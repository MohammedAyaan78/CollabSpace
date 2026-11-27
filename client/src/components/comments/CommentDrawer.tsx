import React, { useState, useEffect } from 'react';
import { DocumentComment } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';
import {
  X,
  Send,
  CheckCircle2,
  RotateCcw,
  Trash2,
  MessageSquare,
  CornerDownRight,
} from 'lucide-react';

interface Props {
  documentId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const CommentDrawer: React.FC<Props> = ({ documentId, isOpen, onClose }) => {
  const { user } = useAuthStore();
  const [comments, setComments] = useState<DocumentComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [activeReplyCommentId, setActiveReplyCommentId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unresolved' | 'resolved'>('unresolved');
  const [isLoading, setIsLoading] = useState(false);

  const fetchComments = async () => {
    setIsLoading(true);
    try {
      const { comments } = await api.getComments(documentId);
      setComments(comments);
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchComments();
    }
  }, [documentId, isOpen]);

  const handleCreateComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    try {
      const { comment } = await api.createComment(documentId, {
        content: newCommentText.trim(),
      });
      setComments([comment, ...comments]);
      setNewCommentText('');
    } catch (err) {
      console.error('Failed to post comment:', err);
    }
  };

  const handleReplySubmit = async (commentId: string) => {
    const text = replyTextMap[commentId];
    if (!text || !text.trim()) return;

    try {
      const { reply } = await api.replyComment(commentId, text.trim());
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? { ...c, replies: [...(c.replies || []), reply] }
            : c
        )
      );
      setReplyTextMap((prev) => ({ ...prev, [commentId]: '' }));
      setActiveReplyCommentId(null);
    } catch (err) {
      console.error('Failed to post reply:', err);
    }
  };

  const handleToggleResolve = async (commentId: string) => {
    try {
      const { comment: updated } = await api.toggleResolveComment(commentId);
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? updated : c))
      );
    } catch (err) {
      console.error('Failed to toggle resolve:', err);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await api.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  const filteredComments = comments.filter((c) => {
    if (filter === 'unresolved') return !c.isResolved;
    if (filter === 'resolved') return c.isResolved;
    return true;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-80 md:w-90 bg-white border-l border-[#E8E8EC] shadow-modal flex flex-col font-sans">
      {/* Header */}
      <div className="p-3.5 border-b border-[#E8E8EC] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#364BEB]" />
          <h2 className="font-semibold text-xs text-[#18181B]">Comments</h2>
          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#F4F4F6] text-[#71717A]">
            {comments.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-[#F4F4F6] text-[#71717A] hover:text-[#18181B]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-[#E8E8EC] px-3 gap-2 text-xs font-medium">
        <button
          onClick={() => setFilter('unresolved')}
          className={`py-2 px-1 border-b-2 transition-colors ${
            filter === 'unresolved'
              ? 'border-[#364BEB] text-[#364BEB] font-semibold'
              : 'border-transparent text-[#71717A] hover:text-[#18181B]'
          }`}
        >
          Open ({comments.filter((c) => !c.isResolved).length})
        </button>
        <button
          onClick={() => setFilter('resolved')}
          className={`py-2 px-1 border-b-2 transition-colors ${
            filter === 'resolved'
              ? 'border-[#364BEB] text-[#364BEB] font-semibold'
              : 'border-transparent text-[#71717A] hover:text-[#18181B]'
          }`}
        >
          Resolved ({comments.filter((c) => c.isResolved).length})
        </button>
      </div>

      {/* New Comment Input */}
      <form onSubmit={handleCreateComment} className="p-3 border-b border-[#E8E8EC]">
        <div className="relative">
          <textarea
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            placeholder="Write a comment..."
            rows={2}
            className="w-full text-xs p-2.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#364BEB] resize-none"
          />
          <button
            type="submit"
            disabled={!newCommentText.trim()}
            className="absolute right-2 bottom-3 p-1 rounded-md bg-[#364BEB] text-white disabled:opacity-30 hover:bg-[#2B3AD4]"
          >
            <Send className="h-3 w-3" />
          </button>
        </div>
      </form>

      {/* Comment List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {filteredComments.map((comment) => (
          <div
            key={comment.id}
            className={`p-3 rounded-lg border transition-all ${
              comment.isResolved
                ? 'bg-[#FAFAFA] border-[#E8E8EC] opacity-75'
                : 'bg-white border-[#E8E8EC] shadow-subtle'
            }`}
          >
            {comment.selectedText && (
              <div className="mb-2 pl-2 border-l-2 border-[#364BEB] text-[11px] text-[#71717A] italic bg-[#F4F4F6] p-1 rounded-r">
                "{comment.selectedText}"
              </div>
            )}

            {/* Author */}
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <img
                  src={comment.author.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author.name}`}
                  alt=""
                  className="h-5 w-5 rounded-full object-cover border border-[#E4E4E7]"
                />
                <div className="text-xs font-semibold text-[#18181B]">{comment.author.name}</div>
                <div className="text-[10px] text-[#A1A1AA]">
                  {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleToggleResolve(comment.id)}
                  className={`p-1 rounded hover:bg-[#F4F4F6] ${
                    comment.isResolved ? 'text-[#10B981]' : 'text-[#A1A1AA] hover:text-[#10B981]'
                  }`}
                  title={comment.isResolved ? 'Reopen' : 'Resolve'}
                >
                  {comment.isResolved ? <RotateCcw className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                </button>

                {user?.id === comment.authorId && (
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(comment.id)}
                    className="p-1 rounded text-[#A1A1AA] hover:text-[#DC2626] hover:bg-[#F4F4F6]"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs text-[#27272A] leading-relaxed mb-2">
              {comment.content}
            </div>

            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="mt-2 pt-2 border-t border-[#F0F0F3] space-y-1.5 pl-2">
                {comment.replies.map((reply) => (
                  <div key={reply.id} className="text-xs bg-[#F8F9FA] p-2 rounded-md">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#18181B]">
                      <span>{reply.author.name}</span>
                      <span className="text-[9px] text-[#A1A1AA] font-normal">
                        {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-[#52525B] mt-0.5">{reply.content}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Reply toggle */}
            <div className="mt-2 pt-1 flex items-center justify-between">
              {activeReplyCommentId === comment.id ? (
                <div className="w-full flex items-center gap-1 mt-1">
                  <input
                    type="text"
                    value={replyTextMap[comment.id] || ''}
                    onChange={(e) =>
                      setReplyTextMap((prev) => ({ ...prev, [comment.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleReplySubmit(comment.id);
                      }
                    }}
                    placeholder="Write a reply..."
                    className="flex-1 text-xs px-2 py-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#364BEB]"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => handleReplySubmit(comment.id)}
                    className="px-2 py-1 text-xs rounded bg-[#364BEB] text-white font-medium hover:bg-[#2B3AD4]"
                  >
                    Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveReplyCommentId(null)}
                    className="text-xs text-[#71717A] px-1 hover:text-[#18181B]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveReplyCommentId(comment.id)}
                  className="flex items-center gap-1 text-[11px] font-medium text-[#71717A] hover:text-[#364BEB]"
                >
                  <CornerDownRight className="h-3 w-3" />
                  <span>Reply</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {filteredComments.length === 0 && (
          <div className="py-12 text-center text-[#A1A1AA] text-xs">
            No comments in this view
          </div>
        )}
      </div>
    </div>
  );
};
