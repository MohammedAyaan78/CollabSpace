import { Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AuthenticatedRequest } from '../types';

export const globalSearch = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const q = (req.query.q as string || '').trim().toLowerCase();
    const workspaceId = req.query.workspaceId as string | undefined;

    if (!q) {
      // Return recent or starred documents as default quick results
      const recentDocs = await prisma.document.findMany({
        where: {
          isArchived: false,
          ...(workspaceId ? { workspaceId } : {
            workspace: {
              members: {
                some: { userId },
              },
            },
          }),
        },
        take: 8,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          title: true,
          icon: true,
          workspaceId: true,
          isStarred: true,
          updatedAt: true,
          workspace: {
            select: { id: true, name: true },
          },
        },
      });

      res.json({ results: recentDocs, query: '' });
      return;
    }

    // Search documents
    const documents = await prisma.document.findMany({
      where: {
        isArchived: false,
        ...(workspaceId ? { workspaceId } : {
          workspace: {
            members: {
              some: { userId },
            },
          },
        }),
        OR: [
          { title: { contains: q } },
          { content: { contains: q } },
        ],
      },
      take: 15,
      select: {
        id: true,
        title: true,
        icon: true,
        workspaceId: true,
        isStarred: true,
        updatedAt: true,
        workspace: {
          select: { id: true, name: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Search workspaces
    const workspaces = await prisma.workspace.findMany({
      where: {
        members: {
          some: { userId },
        },
        name: { contains: q },
      },
      take: 5,
      select: {
        id: true,
        name: true,
        icon: true,
        slug: true,
      },
    });

    res.json({
      results: {
        documents,
        workspaces,
      },
      query: q,
    });
  } catch (err) {
    next(err);
  }
};

