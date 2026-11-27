import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { AuthenticatedRequest } from '../types';

export const createWorkspaceSchema = z.object({
  name: z.string().min(2, 'Workspace name must be at least 2 characters'),
  description: z.string().optional(),
  icon: z.string().optional(),
});

export const updateWorkspaceSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'MEMBER', 'GUEST']).default('MEMBER'),
});

export const getUserWorkspaces = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;

    const memberships = await prisma.workspaceMember.findMany({
      where: { userId },
      include: {
        workspace: {
          include: {
            owner: {
              select: { id: true, name: true, email: true, avatarUrl: true },
            },
            members: {
              include: {
                user: {
                  select: { id: true, name: true, email: true, avatarUrl: true, color: true },
                },
              },
            },
            _count: {
              select: { documents: true, members: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const workspaces = memberships.map((m) => ({
      ...m.workspace,
      currentUserRole: m.role,
    }));

    res.json({ workspaces });
  } catch (err) {
    next(err);
  }
};

export const getWorkspaceById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const workspace = await prisma.workspace.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true, color: true, jobTitle: true },
            },
          },
        },
        documents: {
          where: { isArchived: false },
          select: {
            id: true,
            title: true,
            icon: true,
            parentId: true,
            isStarred: true,
            isPublic: true,
            updatedAt: true,
          },
          orderBy: { updatedAt: 'desc' },
        },
        _count: {
          select: { documents: true, members: true },
        },
      },
    });

    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found' });
      return;
    }

    const currentMember = workspace.members.find((m) => m.userId === userId);
    if (!currentMember && workspace.ownerId !== userId) {
      res.status(403).json({ error: 'Access denied to this workspace' });
      return;
    }

    res.json({
      workspace: {
        ...workspace,
        currentUserRole: currentMember?.role || (workspace.ownerId === userId ? 'OWNER' : 'MEMBER'),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createWorkspace = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { name, description, icon } = req.body;

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`;

    const workspace = await prisma.workspace.create({
      data: {
        name,
        slug,
        description,
        icon: icon || '🚀',
        ownerId: userId,
        members: {
          create: {
            userId,
            role: 'OWNER',
          },
        },
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true, color: true },
            },
          },
        },
      },
    });

    // Create an initial document
    await prisma.document.create({
      data: {
        workspaceId: workspace.id,
        title: 'Getting Started',
        icon: '📌',
        content: JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'heading',
              attrs: { level: 1 },
              content: [{ type: 'text', text: 'Getting Started with ' + name }],
            },
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'Welcome to your new team workspace! Invite collaborators, create pages, and collaborate in real-time.',
                },
              ],
            },
          ],
        }),
      },
    });

    res.status(201).json({
      workspace: {
        ...workspace,
        currentUserRole: 'OWNER',
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateWorkspace = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, icon } = req.body;

    const workspace = await prisma.workspace.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(icon && { icon }),
      },
    });

    res.json({ workspace });
  } catch (err) {
    next(err);
  }
};

export const inviteMember = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: workspaceId } = req.params;
    const { email, role } = req.body;
    const inviterId = req.user!.id;

    // Check if user with email exists
    const targetUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (targetUser) {
      // Check if already a member
      const existingMember = await prisma.workspaceMember.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId,
            userId: targetUser.id,
          },
        },
      });

      if (existingMember) {
        res.status(409).json({ error: 'User is already a member of this workspace' });
        return;
      }

      // Add directly as member
      const newMember = await prisma.workspaceMember.create({
        data: {
          workspaceId,
          userId: targetUser.id,
          role,
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, avatarUrl: true, color: true, jobTitle: true },
          },
        },
      });

      // Send notification
      const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
      await prisma.notification.create({
        data: {
          userId: targetUser.id,
          type: 'INVITATION',
          title: 'Workspace Invitation',
          message: `${req.user!.name} added you to ${workspace?.name || 'a workspace'} as ${role}.`,
          link: `/workspace/${workspaceId}`,
        },
      });

      res.status(201).json({
        message: 'Member added successfully',
        member: newMember,
      });
      return;
    }

    // If user doesn't exist yet, create invitation record
    const token = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await prisma.invitation.create({
      data: {
        workspaceId,
        inviterId,
        email: email.toLowerCase(),
        role,
        token,
        expiresAt,
      },
    });

    res.status(201).json({
      message: `Invitation generated for ${email}`,
      invitation,
    });
  } catch (err) {
    next(err);
  }
};

export const updateMemberRole = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: workspaceId, memberId } = req.params;
    const { role } = req.body;

    const updated = await prisma.workspaceMember.update({
      where: {
        id: memberId,
        workspaceId,
      },
      data: { role },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true, jobTitle: true },
        },
      },
    });

    res.json({ message: 'Role updated successfully', member: updated });
  } catch (err) {
    next(err);
  }
};

export const removeMember = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: workspaceId, memberId } = req.params;

    await prisma.workspaceMember.delete({
      where: {
        id: memberId,
        workspaceId,
      },
    });

    res.json({ message: 'Member removed successfully' });
  } catch (err) {
    next(err);
  }
};

