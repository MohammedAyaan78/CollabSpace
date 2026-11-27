import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { WorkspaceSidebar } from '../components/layout/WorkspaceSidebar';
import { TipTapEditor } from '../components/editor/TipTapEditor';
import { LiveCollaborators } from '../components/presence/LiveCollaborators';
import { CursorCanvas } from '../components/presence/CursorCanvas';
import { CommentDrawer } from '../components/comments/CommentDrawer';
import { VersionHistoryModal } from '../components/history/VersionHistoryModal';
import { ShareDialog } from '../components/share/ShareDialog';
import { SettingsModal } from '../components/layout/SettingsModal';
import { NotificationPopover } from '../components/notifications/NotificationPopover';
import api from '../services/api';
import { DocumentItem } from '../types';
import {
  MessageSquare,
  History,
  Share2,
  Star,
  ChevronRight,
} from 'lucide-react';

export const DocumentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentWorkspace,
    selectWorkspace,
    selectDocument,
    updateDocumentMeta,
    deleteDocument,
  } = useWorkspaceStore();

  const [document, setDocument] = useState<DocumentItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [isVersionsOpen, setIsVersionsOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const fetchDoc = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const { document } = await api.getDocument(id);
      setDocument(document);
      selectDocument(id);
      if (document.workspaceId && (!currentWorkspace || currentWorkspace.id !== document.workspaceId)) {
        selectWorkspace(document.workspaceId);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load document');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDoc();
  }, [id]);

  const handleToggleStar = async () => {
    if (!document) return;
    const nextStar = !document.isStarred;
    setDocument({ ...document, isStarred: nextStar });
    await updateDocumentMeta(document.id, { isStarred: nextStar });
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#FAFAFA]">
        <div className="flex flex-col items-center gap-2.5">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#364BEB] border-t-transparent" />
          <span className="text-xs text-[#71717A]">Opening document...</span>
        </div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-[#FAFAFA] p-6 font-sans">
        <h2 className="text-base font-bold text-[#18181B]">
          Document Unavailable
        </h2>
        <p className="text-xs text-[#71717A] mt-1 mb-5 text-center max-w-sm">
          {error || 'The document does not exist or you do not have permission to view it.'}
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#364BEB] text-white"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white font-sans">
      {/* Real-time Multi-User Figma Cursors */}
      <CursorCanvas />

      {/* Resizable / Collapsible Sidebar */}
      <WorkspaceSidebar onOpenSettings={() => setIsSettingsOpen(true)} />

      {/* Main Document Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        {/* Document Top Header */}
        <header className="sticky top-0 z-30 h-13 border-b border-[#E8E8EC] bg-white/90 backdrop-blur-md px-6 flex items-center justify-between shrink-0">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-1.5 text-xs text-[#71717A] overflow-hidden max-w-md">
            <span
              onClick={() => navigate('/dashboard')}
              className="hover:text-[#18181B] cursor-pointer transition-colors"
            >
              Workspaces
            </span>
            <ChevronRight className="h-3 w-3 text-[#A1A1AA] shrink-0" />
            <span
              onClick={() => navigate(`/workspace/${document.workspaceId}`)}
              className="hover:text-[#18181B] cursor-pointer transition-colors truncate"
            >
              {document.workspace?.name || 'Workspace'}
            </span>
            <ChevronRight className="h-3 w-3 text-[#A1A1AA] shrink-0" />
            <span className="font-semibold text-[#18181B] truncate">
              {document.title}
            </span>
          </div>

          {/* Collaborative Controls */}
          <div className="flex items-center gap-2.5">
            {/* Live Presence Avatars & Connection Indicator */}
            <LiveCollaborators permission={document.userPermission || 'EDIT'} />

            {/* Favorite Star */}
            <button
              type="button"
              onClick={handleToggleStar}
              className="p-1 rounded-md hover:bg-[#F4F4F6] text-[#71717A] hover:text-amber-500 transition-colors"
              title={document.isStarred ? 'Unfavorite' : 'Add to Favorites'}
            >
              <Star
                className={`h-4 w-4 ${
                  document.isStarred ? 'text-amber-500 fill-amber-500' : ''
                }`}
              />
            </button>

            {/* Comments Toggle */}
            <button
              type="button"
              onClick={() => setIsCommentsOpen(!isCommentsOpen)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                isCommentsOpen
                  ? 'bg-[#EBF0FF] border-[#CAD3FD] text-[#364BEB] font-semibold'
                  : 'border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F6]'
              }`}
              title="Discussions"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Comments</span>
              {document._count?.comments ? (
                <span className="ml-0.5 px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#EBF0FF] text-[#364BEB]">
                  {document._count.comments}
                </span>
              ) : null}
            </button>

            {/* Version History Button */}
            <button
              type="button"
              onClick={() => setIsVersionsOpen(true)}
              className="p-1.5 rounded-md border border-[#E4E4E7] hover:bg-[#F4F4F6] text-[#52525B]"
              title="Version History"
            >
              <History className="h-3.5 w-3.5" />
            </button>

            {/* Share Document Button */}
            <button
              type="button"
              onClick={() => setIsShareOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-[#364BEB] text-white hover:bg-[#2B3AD4] shadow-xs"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>

            <NotificationPopover />
          </div>
        </header>

        {/* TipTap Document Canvas */}
        <TipTapEditor
          document={document}
          permission={document.userPermission || 'EDIT'}
          onOpenComments={() => setIsCommentsOpen(true)}
          onOpenVersions={() => setIsVersionsOpen(true)}
          onOpenShare={() => setIsShareOpen(true)}
          onTitleChange={(title) => setDocument((prev) => (prev ? { ...prev, title } : null))}
          onIconChange={(icon) => setDocument((prev) => (prev ? { ...prev, icon } : null))}
        />
      </div>

      {/* Slide-out Comments Drawer */}
      <CommentDrawer
        documentId={document.id}
        isOpen={isCommentsOpen}
        onClose={() => setIsCommentsOpen(false)}
      />

      {/* Version History Modal */}
      <VersionHistoryModal
        documentId={document.id}
        isOpen={isVersionsOpen}
        onClose={() => setIsVersionsOpen(false)}
        onRestored={fetchDoc}
      />

      {/* Share Dialog */}
      <ShareDialog
        document={document}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        onUpdated={fetchDoc}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};
