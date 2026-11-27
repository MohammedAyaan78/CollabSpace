import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { AuthenticatedRequest, PermissionLevel } from '../types';

export const createDocumentSchema = z.object({
  workspaceId: z.string(),
  parentId: z.string().optional().nullable(),
  title: z.string().default('Untitled'),
  icon: z.string().default('📄'),
});

export const updateDocumentSchema = z.object({
  title: z.string().optional(),
  icon: z.string().optional(),
  coverUrl: z.string().optional().nullable(),
  isStarred: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  content: z.string().optional(),
  isPublic: z.boolean().optional(),
  publicRole: z.enum(['VIEW', 'COMMENT', 'EDIT']).optional(),
});

export const setPermissionSchema = z.object({
  userId: z.string(),
  role: z.enum(['VIEW', 'COMMENT', 'EDIT']),
});

export const getWorkspaceDocuments = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { workspaceId } = req.params;
    const userId = req.user?.id;

    const documents = await prisma.document.findMany({
      where: {
        workspaceId,
        isArchived: false,
      },
      select: {
        id: true,
        workspaceId: true,
        parentId: true,
        title: true,
        icon: true,
        isStarred: true,
        isPublic: true,
        publicRole: true,
        updatedAt: true,
        createdAt: true,
        permissions: userId ? {
          where: { userId },
          select: { role: true },
        } : undefined,
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.json({ documents });
  } catch (err) {
    next(err);
  }
};

export const getDocumentById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const doc = await prisma.document.findUnique({
      where: { id },
      include: {
        workspace: {
          select: {
            id: true,
            name: true,
            slug: true,
            ownerId: true,
            members: {
              include: {
                user: {
                  select: { id: true, name: true, email: true, avatarUrl: true, color: true },
                },
              },
            },
          },
        },
        permissions: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true, color: true },
            },
          },
        },
        parent: {
          select: { id: true, title: true, icon: true },
        },
        _count: {
          select: { comments: true, versions: true },
        },
      },
    });

    if (!doc) {
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    // Determine current user's effective permission
    let userPermission: PermissionLevel = 'VIEW';
    if (userId) {
      if (doc.workspace.ownerId === userId) {
        userPermission = 'EDIT';
      } else {
        const explicit = doc.permissions.find((p) => p.userId === userId);
        if (explicit) {
          userPermission = explicit.role as PermissionLevel;
        } else {
          const member = doc.workspace.members.find((m) => m.userId === userId);
          if (member) {
            userPermission = member.role === 'GUEST' ? 'VIEW' : 'EDIT';
          }
        }
      }
    } else if (doc.isPublic) {
      userPermission = (doc.publicRole as PermissionLevel) || 'VIEW';
    }

    res.json({
      document: {
        ...doc,
        userPermission,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createDocument = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { workspaceId, parentId, title, icon } = req.body;

    const document = await prisma.document.create({
      data: {
        workspaceId,
        parentId: parentId || null,
        title: title || 'Untitled',
        icon: icon || '📄',
        lastEditedById: userId,
        content: JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'heading',
              attrs: { level: 1 },
              content: [{ type: 'text', text: title || 'Untitled' }],
            },
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Start typing or press "/" for commands...' }],
            },
          ],
        }),
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        workspaceId,
        documentId: document.id,
        userId,
        action: 'CREATE_DOCUMENT',
        details: JSON.stringify({ title: document.title }),
      },
    });

    res.status(201).json({ document });
  } catch (err) {
    next(err);
  }
};

export const updateDocument = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { title, icon, coverUrl, isStarred, isArchived, content, isPublic, publicRole } = req.body;

    const doc = await prisma.document.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(icon !== undefined && { icon }),
        ...(coverUrl !== undefined && { coverUrl }),
        ...(isStarred !== undefined && { isStarred }),
        ...(isArchived !== undefined && { isArchived }),
        ...(content !== undefined && { content }),
        ...(isPublic !== undefined && { isPublic }),
        ...(publicRole !== undefined && { publicRole }),
        ...(userId && { lastEditedById: userId }),
      },
    });

    res.json({ document: doc });
  } catch (err) {
    next(err);
  }
};

export const deleteDocument = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.document.delete({
      where: { id },
    });

    res.json({ message: 'Document deleted permanently' });
  } catch (err) {
    next(err);
  }
};

export const duplicateDocument = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const original = await prisma.document.findUnique({
      where: { id },
    });

    if (!original) {
      res.status(404).json({ error: 'Original document not found' });
      return;
    }

    const duplicated = await prisma.document.create({
      data: {
        workspaceId: original.workspaceId,
        parentId: original.parentId,
        title: `${original.title} (Copy)`,
        icon: original.icon,
        coverUrl: original.coverUrl,
        content: original.content,
        yDocState: original.yDocState,
        lastEditedById: userId,
      },
    });

    res.status(201).json({ document: duplicated });
  } catch (err) {
    next(err);
  }
};

export const setDocumentPermission = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: documentId } = req.params;
    const { userId, role } = req.body;

    const permission = await prisma.documentPermission.upsert({
      where: {
        documentId_userId: {
          documentId,
          userId,
        },
      },
      update: { role },
      create: {
        documentId,
        userId,
        role,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true },
        },
      },
    });

    res.json({ permission });
  } catch (err) {
    next(err);
  }
};

export const removeDocumentPermission = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: documentId, userId } = req.params;

    await prisma.documentPermission.delete({
      where: {
        documentId_userId: {
          documentId,
          userId,
        },
      },
    });

    res.json({ message: 'Permission removed' });
  } catch (err) {
    next(err);
  }
};

