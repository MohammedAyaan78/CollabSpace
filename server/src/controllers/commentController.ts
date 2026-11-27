import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { pubsub } from '../redis';
import { AuthenticatedRequest } from '../types';

export const createCommentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty'),
  blockId: z.string().optional(),
  selectedText: z.string().optional(),
});

export const createReplySchema = z.object({
  content: z.string().min(1, 'Reply cannot be empty'),
});

export const getDocumentComments = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId } = req.params;

    const comments = await prisma.comment.findMany({
      where: { documentId },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true },
        },
        resolvedBy: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        replies: {
          include: {
            author: {
              select: { id: true, name: true, email: true, avatarUrl: true, color: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ comments });
  } catch (err) {
    next(err);
  }
};

export const createComment = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { documentId } = req.params;
    const authorId = req.user!.id;
    const { content, blockId, selectedText } = req.body;

    const comment = await prisma.comment.create({
      data: {
        documentId,
        authorId,
        content,
        blockId: blockId || null,
        selectedText: selectedText || null,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true },
        },
        replies: true,
      },
    });

    // Notify document collaborators via pubsub
    await pubsub.publish(
      `doc-events:${documentId}`,
      JSON.stringify({
        type: 'COMMENT_CREATED',
        comment,
      })
    );

    res.status(201).json({ comment });
  } catch (err) {
    next(err);
  }
};

export const replyComment = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { commentId } = req.params;
    const authorId = req.user!.id;
    const { content } = req.body;

    const reply = await prisma.commentReply.create({
      data: {
        commentId,
        authorId,
        content,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true },
        },
        comment: {
          select: { documentId: true },
        },
      },
    });

    // Broadcast update
    await pubsub.publish(
      `doc-events:${reply.comment.documentId}`,
      JSON.stringify({
        type: 'REPLY_CREATED',
        commentId,
        reply,
      })
    );

    res.status(201).json({ reply });
  } catch (err) {
    next(err);
  }
};

export const toggleResolveComment = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { commentId } = req.params;
    const userId = req.user!.id;

    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      res.status(404).json({ error: 'Comment not found' });
      return;
    }

    const updated = await prisma.comment.update({
      where: { id: commentId },
      data: {
        isResolved: !comment.isResolved,
        resolvedById: !comment.isResolved ? userId : null,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatarUrl: true, color: true },
        },
        resolvedBy: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        replies: {
          include: {
            author: {
              select: { id: true, name: true, email: true, avatarUrl: true, color: true },
            },
          },
        },
      },
    });

    await pubsub.publish(
      `doc-events:${updated.documentId}`,
      JSON.stringify({
        type: 'COMMENT_RESOLVED_TOGGLED',
        comment: updated,
      })
    );

    res.json({ comment: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteComment = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { commentId } = req.params;
    const userId = req.user!.id;

    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      res.status(404).json({ error: 'Comment not found' });
      return;
    }

    if (comment.authorId !== userId) {
      res.status(403).json({ error: 'Only the author can delete this comment' });
      return;
    }

    await prisma.comment.delete({
      where: { id: commentId },
    });

    await pubsub.publish(
      `doc-events:${comment.documentId}`,
      JSON.stringify({
        type: 'COMMENT_DELETED',
        commentId,
      })
    );

    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    next(err);
  }
};

