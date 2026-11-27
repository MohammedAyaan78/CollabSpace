import { Server as HTTPServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import url from 'url';
import jwt from 'jsonwebtoken';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';
import { prisma } from '../prisma';
import { docManager, CollaborativeDoc, WSClientContext } from './docManager';
import { pubsub } from '../redis';
import { PermissionLevel } from '../types';

const MESSAGE_SYNC = 0;
const MESSAGE_AWARENESS = 1;
const MESSAGE_CUSTOM = 2;

const JWT_SECRET = process.env.JWT_SECRET || 'nexvia-jwt-production-secret-key-collaborative-2026';

export function setupWebSocketServer(server: HTTPServer): WebSocketServer {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', async (conn: WebSocket, req) => {
    try {
      const parsedUrl = url.parse(req.url || '', true);
      const docName = parsedUrl.query.doc as string;
      const token = parsedUrl.query.token as string | undefined;

      if (!docName) {
        conn.close(4000, 'Missing document ID parameter');
        return;
      }

      // 1. Authenticate user and verify document access
      let userId: string | undefined;
      let userName = 'Anonymous Collaborator';
      let userColor = '#6366F1';
      let userAvatar: string | undefined;
      let canEdit = false;

      if (token) {
        try {
          const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
          const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, name: true, color: true, avatarUrl: true },
          });
          if (user) {
            userId = user.id;
            userName = user.name;
            userColor = user.color || '#6366F1';
            userAvatar = user.avatarUrl || undefined;
          }
        } catch {
          // Token invalid, treat as guest/public if document allows
        }
      }

      // Check document permissions
      const docRecord = await prisma.document.findUnique({
        where: { id: docName },
        include: {
          workspace: {
            include: {
              members: userId ? { where: { userId } } : false,
            },
          },
          permissions: userId ? { where: { userId } } : false,
        },
      });

      if (!docRecord) {
        conn.close(4004, 'Document not found');
        return;
      }

      // Determine editing rights
      if (userId) {
        if (docRecord.workspace.ownerId === userId) {
          canEdit = true;
        } else {
          const explicit = docRecord.permissions?.[0];
          if (explicit) {
            canEdit = explicit.role === 'EDIT';
          } else {
            const member = docRecord.workspace.members?.[0];
            if (member) {
              canEdit = member.role !== 'GUEST';
            }
          }
        }
      } else if (docRecord.isPublic && docRecord.publicRole === 'EDIT') {
        canEdit = true;
      }

      // If user has no access at all and doc is not public
      if (!userId && !docRecord.isPublic) {
        conn.close(4003, 'Unauthorized access to private document');
        return;
      }

      const clientContext: WSClientContext = {
        userId,
        name: userName,
        color: userColor,
        avatarUrl: userAvatar,
        canEdit,
      };

      const doc = await docManager.getDoc(docName);
      doc.conns.set(conn, clientContext);

      // Listen to pubsub events for this document (e.g., version restore, comments)
      const eventListener = (msg: string) => {
        if (conn.readyState === WebSocket.OPEN) {
          const encoder = encoding.createEncoder();
          encoding.writeVarUint(encoder, MESSAGE_CUSTOM);
          encoding.writeVarString(encoder, msg);
          conn.send(encoding.toUint8Array(encoder));
        }
      };
      pubsub.subscribe(`doc-events:${docName}`, eventListener);

      // Send initial Sync Step 1 to new client
      const encoder = encoding.createEncoder();
      encoding.writeVarUint(encoder, MESSAGE_SYNC);
      syncProtocol.writeSyncStep1(encoder, doc);
      conn.send(encoding.toUint8Array(encoder));

      // Send current awareness states
      const awarenessStates = doc.awareness.getStates();
      if (awarenessStates.size > 0) {
        const awarenessEncoder = encoding.createEncoder();
        encoding.writeVarUint(awarenessEncoder, MESSAGE_AWARENESS);
        encoding.writeVarUint8Array(
          awarenessEncoder,
          awarenessProtocol.encodeAwarenessUpdate(doc.awareness, Array.from(awarenessStates.keys()))
        );
        conn.send(encoding.toUint8Array(awarenessEncoder));
      }

      // Handle incoming messages from client
      conn.on('message', (message: ArrayBuffer | Buffer) => {
        try {
          const uint8 = new Uint8Array(message as ArrayBuffer);
          const decoder = decoding.createDecoder(uint8);
          const messageType = decoding.readVarUint(decoder);

          switch (messageType) {
            case MESSAGE_SYNC: {
              // Check if user has edit permissions before applying updates
              if (!clientContext.canEdit) {
                // If it's just asking for sync step 1 / 2, we can respond with state
                const syncType = decoding.readVarUint(decoder);
                if (syncType === syncProtocol.messageYjsSyncStep1) {
                  const replyEncoder = encoding.createEncoder();
                  encoding.writeVarUint(replyEncoder, MESSAGE_SYNC);
                  syncProtocol.writeSyncStep2(replyEncoder, doc);
                  conn.send(encoding.toUint8Array(replyEncoder));
                }
                return; // Silently discard edit attempts from read-only clients
              }

              const replyEncoder = encoding.createEncoder();
              encoding.writeVarUint(replyEncoder, MESSAGE_SYNC);
              syncProtocol.readSyncMessage(decoder, replyEncoder, doc, conn);

              if (encoding.length(replyEncoder) > 1) {
                conn.send(encoding.toUint8Array(replyEncoder));
              }

              // Broadcast update to other connected clients
              broadcastSync(doc, conn);
              break;
            }

            case MESSAGE_AWARENESS: {
              const update = decoding.readVarUint8Array(decoder);
              awarenessProtocol.applyAwarenessUpdate(doc.awareness, update, conn);
              // Broadcast awareness to others
              broadcastAwareness(doc, update, conn);
              break;
            }

            case MESSAGE_CUSTOM: {
              // Custom client messages if needed
              break;
            }
          }
        } catch (err) {
          console.error('Error handling WebSocket message:', err);
        }
      });

      // Cleanup on disconnect
      conn.on('close', () => {
        doc.conns.delete(conn);
        pubsub.unsubscribe(`doc-events:${docName}`, eventListener);

        // Remove awareness state
        awarenessProtocol.removeAwarenessStates(
          doc.awareness,
          [doc.clientID],
          null
        );

        if (doc.conns.size === 0) {
          doc.saveToDatabase();
        }
      });

      conn.on('error', (err) => {
        console.error('WebSocket connection error:', err);
      });
    } catch (err) {
      console.error('WebSocket connection setup error:', err);
      conn.close(4500, 'Internal server error');
    }
  });

  function broadcastSync(doc: CollaborativeDoc, excludeConn: WebSocket) {
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, MESSAGE_SYNC);
    syncProtocol.writeSyncStep2(encoder, doc);
    const msg = encoding.toUint8Array(encoder);

    doc.conns.forEach((_, client) => {
      if (client !== excludeConn && client.readyState === WebSocket.OPEN) {
        client.send(msg);
      }
    });
  }

  function broadcastAwareness(doc: CollaborativeDoc, update: Uint8Array, excludeConn: WebSocket) {
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, MESSAGE_AWARENESS);
    encoding.writeVarUint8Array(encoder, update);
    const msg = encoding.toUint8Array(encoder);

    doc.conns.forEach((_, client) => {
      if (client !== excludeConn && client.readyState === WebSocket.OPEN) {
        client.send(msg);
      }
    });
  }

  return wss;
}

