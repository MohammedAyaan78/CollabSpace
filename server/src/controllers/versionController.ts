import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { pubsub } from '../redis';
import { AuthenticatedRequest } from '../types';

export const createVersionSchema = z.object({
  title: z.string().default('Manual Snapshot'),
  changeSummary: z.string().optional(),
});

export const getDocumentVersions = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId } = req.params;

    const versions = await prisma.documentVersion.findMany({
      where: { documentId },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ versions });
  } catch (err) {
    next(err);
  }
};

export const createVersionSnapshot = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId } = req.params;
    const userId = req.user!.id;
    const { title, changeSummary } = req.body;

    const doc = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!doc) {
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    const version = await prisma.documentVersion.create({
      data: {
        documentId,
        createdById: userId,
        title: title || `Version ${new Date().toLocaleTimeString()}`,
        content: doc.content,
        yDocState: doc.yDocState,
        changeSummary: changeSummary || 'Manual snapshot saved',
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true },
        },
      },
    });

    res.status(201).json({ version });
  } catch (err) {
    next(err);
  }
};

export const restoreVersion = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId, versionId } = req.params;
    const userId = req.user!.id;

    const versionToRestore = await prisma.documentVersion.findUnique({
      where: { id: versionId },
    });

    if (!versionToRestore || versionToRestore.documentId !== documentId) {
      res.status(404).json({ error: 'Version not found for this document' });
      return;
    }

    // Save a backup of the state right before restoration
    const currentDoc = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (currentDoc) {
      await prisma.documentVersion.create({
        data: {
          documentId,
          createdById: userId,
          title: `Pre-restore Backup (${new Date().toLocaleTimeString()})`,
          content: currentDoc.content,
          yDocState: currentDoc.yDocState,
          changeSummary: `State before restoring to "${versionToRestore.title}"`,
        },
      });
    }

    // Restore the document content
    const updatedDoc = await prisma.document.update({
      where: { id: documentId },
      data: {
        content: versionToRestore.content,
        yDocState: versionToRestore.yDocState,
        lastEditedById: userId,
      },
    });

    // Notify real-time clients to re-sync
    await pubsub.publish(
      `doc-events:${documentId}`,
      JSON.stringify({
        type: 'VERSION_RESTORED',
        versionId,
        restoredBy: req.user!.name,
        content: versionToRestore.content,
        yDocState: versionToRestore.yDocState,
      })
    );

    res.json({
      message: `Restored to version "${versionToRestore.title}"`,
      document: updatedDoc,
    });
  } catch (err) {
    next(err);
  }
};

