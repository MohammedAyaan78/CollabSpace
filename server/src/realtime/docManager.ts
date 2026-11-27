import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import { prisma } from '../prisma';
import { pubsub } from '../redis';

export interface WSClientContext {
  userId?: string;
  name?: string;
  color?: string;
  avatarUrl?: string;
  canEdit: boolean;
}

export class CollaborativeDoc extends Y.Doc {
  name: string;
  awareness: awarenessProtocol.Awareness;
  conns = new Map<any, WSClientContext>();
  private saveTimeout: NodeJS.Timeout | null = null;
  private _isDbLoaded = false;

  constructor(name: string) {
    super();
    this.name = name;
    this.awareness = new awarenessProtocol.Awareness(this);
    this.awareness.setLocalState(null);

    // Subscribe to Redis updates from other server instances
    pubsub.subscribe(`doc-updates:${name}`, (message: string) => {
      try {
        const payload = JSON.parse(message);
        if (payload.originServer !== process.pid && payload.update) {
          const update = Buffer.from(payload.update, 'base64');
          Y.applyUpdate(this, update, 'redis');
        }
      } catch (err) {
        console.error('Failed to apply Redis update:', err);
      }
    });

    // Listen to local document updates
    this.on('update', (update: Uint8Array, origin: any) => {
      // If the update was not from Redis, broadcast to other instances via Redis
      if (origin !== 'redis') {
        const base64Update = Buffer.from(update).toString('base64');
        pubsub.publish(
          `doc-updates:${name}`,
          JSON.stringify({
            originServer: process.pid,
            update: base64Update,
          })
        );
      }

      // Schedule persistence to database
      this.scheduleSave();
    });
  }

  async loadFromDatabase(): Promise<void> {
    if (this._isDbLoaded) return;
    try {
      const docRecord = await prisma.document.findUnique({
        where: { id: this.name },
      });

      if (docRecord?.yDocState) {
        const binaryState = Buffer.from(docRecord.yDocState, 'base64');
        Y.applyUpdate(this, binaryState, 'init');
      } else if (docRecord?.content) {
        // If no binary Yjs state exists yet but json content does, initialize Y.XmlFragment or text
        try {
          const parsed = JSON.parse(docRecord.content);
          // Store initial state
        } catch {}
      }
      this._isDbLoaded = true;
    } catch (err) {
      console.error(`Failed to load document ${this.name} from DB:`, err);
    }
  }

  scheduleSave(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }

    this.saveTimeout = setTimeout(async () => {
      await this.saveToDatabase();
    }, 2000);
  }

  async saveToDatabase(): Promise<void> {
    try {
      const state = Y.encodeStateAsUpdate(this);
      const base64State = Buffer.from(state).toString('base64');

      await prisma.document.update({
        where: { id: this.name },
        data: {
          yDocState: base64State,
          updatedAt: new Date(),
        },
      });
      // console.log(`💾 Saved document snapshot for ${this.name}`);
    } catch (err) {
      console.error(`Error saving document ${this.name} to DB:`, err);
    }
  }

  destroy(): void {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
      this.saveToDatabase();
    }
    this.awareness.destroy();
    super.destroy();
  }
}

class DocumentManager {
  private docs = new Map<string, CollaborativeDoc>();

  async getDoc(name: string): Promise<CollaborativeDoc> {
    let doc = this.docs.get(name);
    if (!doc) {
      doc = new CollaborativeDoc(name);
      this.docs.set(name, doc);
      await doc.loadFromDatabase();
    }
    return doc;
  }

  removeDoc(name: string): void {
    const doc = this.docs.get(name);
    if (doc) {
      doc.destroy();
      this.docs.delete(name);
    }
  }
}

export const docManager = new DocumentManager();
