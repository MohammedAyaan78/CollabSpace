import { Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AuthenticatedRequest, PermissionLevel } from '../types';

export const checkWorkspaceAccess = (requiredRole?: 'ADMIN' | 'OWNER') => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.id;
      const workspaceId = req.params.workspaceId || req.body.workspaceId;

      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      if (!workspaceId) {
        res.status(400).json({ error: 'Workspace ID required' });
        return;
      }

      const membership = await prisma.workspaceMember.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId,
            userId,
          },
        },
      });

      if (!membership) {
        // Check if user is owner of workspace
        const workspace = await prisma.workspace.findUnique({
          where: { id: workspaceId },
        });

        if (!workspace || workspace.ownerId !== userId) {
          res.status(403).json({ error: 'You do not have access to this workspace' });
          return;
        }
      } else if (requiredRole) {
        if (requiredRole === 'OWNER' && membership.role !== 'OWNER') {
          res.status(403).json({ error: 'Workspace owner permission required' });
          return;
        }
        if (requiredRole === 'ADMIN' && membership.role !== 'OWNER' && membership.role !== 'ADMIN') {
          res.status(403).json({ error: 'Workspace admin permission required' });
          return;
        }
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

export const checkDocumentPermission = (minLevel: PermissionLevel) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.id;
      const documentId = req.params.documentId || req.params.id || req.body.documentId;

      if (!documentId) {
        res.status(400).json({ error: 'Document ID required' });
        return;
      }

      const doc = await prisma.document.findUnique({
        where: { id: documentId },
        include: {
          workspace: {
            include: {
              members: {
                where: userId ? { userId } : { userId: 'non-existent' },
              },
            },
          },
          permissions: userId ? {
            where: { userId },
          } : undefined,
        },
      });

      if (!doc) {
        res.status(404).json({ error: 'Document not found' });
        return;
      }

      // 1. If public document and requesting VIEW or matches publicRole
      if (doc.isPublic) {
        if (minLevel === 'VIEW') {
          return next();
        }
        if (minLevel === 'COMMENT' && (doc.publicRole === 'COMMENT' || doc.publicRole === 'EDIT')) {
          return next();
        }
        if (minLevel === 'EDIT' && doc.publicRole === 'EDIT') {
          return next();
        }
      }

      // If user not authenticated at this stage, deny
      if (!userId) {
        res.status(401).json({ error: 'Authentication required to access this document' });
        return;
      }

      // 2. If workspace owner
      if (doc.workspace.ownerId === userId) {
        return next();
      }

      // 3. Check explicit document permission override
      const explicitPerm = doc.permissions?.[0];
      if (explicitPerm) {
        const userLevel = explicitPerm.role as PermissionLevel;
        if (canFulfillPermission(userLevel, minLevel)) {
          return next();
        } else {
          res.status(403).json({
            error: `Insufficient document permissions. Required: ${minLevel}, Current: ${userLevel}`,
          });
          return;
        }
      }

      // 4. Check workspace membership role
      const member = doc.workspace.members[0];
      if (!member) {
        res.status(403).json({ error: 'You are not a member of this workspace' });
        return;
      }

      if (member.role === 'OWNER' || member.role === 'ADMIN') {
        return next();
      }

      if (member.role === 'MEMBER') {
        return next(); // Default workspace members have EDIT access to workspace docs
      }

      if (member.role === 'GUEST') {
        if (minLevel === 'VIEW') return next();
        res.status(403).json({ error: 'Guest members have read-only access to this document' });
        return;
      }

      res.status(403).json({ error: 'Permission denied' });
    } catch (err) {
      next(err);
    }
  };
};

export const canFulfillPermission = (userLevel: PermissionLevel, requiredLevel: PermissionLevel): boolean => {
  const levels: Record<PermissionLevel, number> = {
    VIEW: 1,
    COMMENT: 2,
    EDIT: 3,
  };
  return levels[userLevel] >= levels[requiredLevel];
};

