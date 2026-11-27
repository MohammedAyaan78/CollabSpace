import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { useAuthStore } from '../../store/useAuthStore';
import {
  Search,
  Plus,
  Home,
  Star,
  ChevronDown,
  ChevronRight,
  Settings,
  LogOut,
  Folder,
  FileText,
  Users,
  PanelLeftClose,
  PanelLeft,
  MoreHorizontal,
  Trash2,
  Copy,
  Layers,
} from 'lucide-react';
import { DocumentItem } from '../../types';

interface Props {
  onOpenSettings: () => void;
}

export const WorkspaceSidebar: React.FC<Props> = ({ onOpenSettings }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const {
    workspaces,
    currentWorkspace,
    selectWorkspace,
    documents,
    currentDocument,
    createDocument,
    deleteDocument,
    duplicateDocument,
    updateDocumentMeta,
    isSidebarOpen,
    toggleSidebar,
    setCommandPaletteOpen,
  } = useWorkspaceStore();

  const [expandedDocs, setExpandedDocs] = useState<Record<string, boolean>>({});
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);
  const [docMenuId, setDocMenuId] = useState<string | null>(null);

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateNewPage = async (parentId?: string | null) => {
    try {
      const doc = await createDocument(parentId, 'Untitled', '📄');
      if (parentId) {
        setExpandedDocs((prev) => ({ ...prev, [parentId]: true }));
      }
      navigate(`/document/${doc.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const starredDocs = documents.filter((d) => d.isStarred);
  const rootDocs = documents.filter((d) => !d.parentId);

  const renderDocTreeItem = (doc: DocumentItem, depth = 0) => {
    const children = documents.filter((d) => d.parentId === doc.id);
    const hasChildren = children.length > 0;
    const isExpanded = !!expandedDocs[doc.id];
    const isActive = location.pathname === `/document/${doc.id}`;

    return (
      <div key={doc.id} className="select-none">
        <div
          onClick={() => navigate(`/document/${doc.id}`)}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          className={`group relative flex items-center justify-between py-1.5 pr-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${isActive
              ? 'bg-[#EBF0FF] text-[#18181B] font-semibold'
              : 'text-[#52525B] hover:bg-[#F0F0F3] hover:text-[#18181B]'
            }`}
        >
          <div className="flex items-center gap-1.5 overflow-hidden">
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => toggleExpand(doc.id, e)}
                className="p-0.5 rounded hover:bg-[#E4E4E7] text-[#71717A]"
              >
                {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              </button>
            ) : (
              <span className="w-3.5" />
            )}

            <span className="text-sm shrink-0">{doc.icon || '📄'}</span>
            <span className="truncate">{doc.title || 'Untitled'}</span>
          </div>

          {/* Hover Action Buttons */}
          <div className="hidden group-hover:flex items-center gap-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCreateNewPage(doc.id);
              }}
              className="p-1 rounded hover:bg-[#E4E4E7] text-[#71717A] hover:text-[#18181B]"
              title="Add sub-page"
            >
              <Plus className="h-3 w-3" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDocMenuId(docMenuId === doc.id ? null : doc.id);
              }}
              className="p-1 rounded hover:bg-[#E4E4E7] text-[#71717A] hover:text-[#18181B]"
            >
              <MoreHorizontal className="h-3 w-3" />
            </button>
          </div>

          {/* Context Menu Dropdown */}
          {docMenuId === doc.id && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-2 top-full mt-1 z-50 w-38 rounded-lg bg-white border border-[#E4E4E7] shadow-dropdown p-1 text-xs"
            >
              <button
                type="button"
                onClick={() => {
                  updateDocumentMeta(doc.id, { isStarred: !doc.isStarred });
                  setDocMenuId(null);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#F4F4F6] text-left text-[#27272A]"
              >
                <Star className="h-3.5 w-3.5 text-amber-500" />
                <span>{doc.isStarred ? 'Unfavorite' : 'Add to Favorites'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  duplicateDocument(doc.id);
                  setDocMenuId(null);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#F4F4F6] text-left text-[#27272A]"
              >
                <Copy className="h-3.5 w-3.5 text-[#71717A]" />
                <span>Duplicate</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  deleteDocument(doc.id);
                  setDocMenuId(null);
                  if (isActive) navigate('/dashboard');
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-[#FEF2F2] text-[#DC2626] text-left"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-0.5">
            {children.map((child) => renderDocTreeItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (!isSidebarOpen) {
    return (
      <div className="p-3 border-r border-[#E8E8EC] bg-[#FBFBFC] h-screen flex flex-col items-center">
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-[#F0F0F3] text-[#71717A]"
          title="Open Sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <aside className="w-60 border-r border-[#E8E8EC] bg-[#FBFBFC] flex flex-col h-screen shrink-0 select-none z-30 transition-all font-sans">
      {/* Workspace Switcher Header */}
      <div className="relative p-3 border-b border-[#E8E8EC]">
        <div
          onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
          className="flex items-center justify-between p-1.5 rounded-lg hover:bg-[#F0F0F3] cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#364BEB]/10 text-xs shrink-0 font-semibold">
              {currentWorkspace?.icon || '🚀'}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-semibold text-[#18181B] truncate">
                {currentWorkspace?.name || 'Workspace'}
              </div>
              <div className="text-[10px] text-[#71717A]">CollabSpace</div>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[#71717A]">
            <ChevronDown className="h-3 w-3" />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleSidebar();
              }}
              className="p-1 rounded hover:bg-[#E4E4E7]"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Workspace Dropdown */}
        {showWorkspaceMenu && (
          <div className="absolute left-3 right-3 top-full mt-1 z-50 rounded-lg bg-white border border-[#E4E4E7] shadow-dropdown p-1 animate-in fade-in">
            <div className="px-2.5 py-1 text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
              Workspaces
            </div>
            <div className="space-y-0.5 mt-0.5">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    selectWorkspace(ws);
                    setShowWorkspaceMenu(false);
                    navigate(`/workspace/${ws.id}`);
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left text-xs transition-colors ${currentWorkspace?.id === ws.id
                      ? 'bg-[#EBF0FF] text-[#18181B] font-semibold'
                      : 'hover:bg-[#F4F4F6] text-[#52525B]'
                    }`}
                >
                  <span>{ws.icon || '🚀'}</span>
                  <span className="truncate flex-1">{ws.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <div className="px-2 pt-2 space-y-0.5">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#52525B] hover:bg-[#F0F0F3] hover:text-[#18181B] transition-colors"
        >
          <div className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-[#71717A]" />
            <span>Search</span>
          </div>
          <kbd className="text-[10px] bg-white px-1 py-0.2 rounded text-[#71717A] border border-[#E4E4E7]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${location.pathname === '/dashboard'
              ? 'bg-[#EBF0FF] text-[#18181B] font-semibold'
              : 'text-[#52525B] hover:bg-[#F0F0F3] hover:text-[#18181B]'
            }`}
        >
          <Home className="h-3.5 w-3.5 text-[#71717A]" />
          <span>Home</span>
        </button>

        {currentWorkspace && (
          <button
            type="button"
            onClick={() => navigate(`/workspace/${currentWorkspace.id}`)}
            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${location.pathname === `/workspace/${currentWorkspace.id}`
                ? 'bg-[#EBF0FF] text-[#18181B] font-semibold'
                : 'text-[#52525B] hover:bg-[#F0F0F3] hover:text-[#18181B]'
              }`}
          >
            <Folder className="h-3.5 w-3.5 text-[#71717A]" />
            <span>Workspace</span>
          </button>
        )}
      </div>

      {/* Document Tree Section */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-3">
        {/* Favorites Section */}
        {starredDocs.length > 0 && (
          <div>
            <div className="px-2.5 py-1 text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider flex items-center gap-1.5">
              <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
              <span>Favorites</span>
            </div>
            <div className="space-y-0.5 mt-0.5">
              {starredDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => navigate(`/document/${doc.id}`)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${location.pathname === `/document/${doc.id}`
                      ? 'bg-[#EBF0FF] text-[#18181B] font-semibold'
                      : 'text-[#52525B] hover:bg-[#F0F0F3] hover:text-[#18181B]'
                    }`}
                >
                  <span>{doc.icon || '📄'}</span>
                  <span className="truncate">{doc.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Workspace Pages Tree */}
        <div>
          <div className="flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider">
            <span>Workspace Pages</span>
            <button
              type="button"
              onClick={() => handleCreateNewPage(null)}
              className="p-1 rounded hover:bg-[#E4E4E7] text-[#71717A] hover:text-[#18181B]"
              title="Add document"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="space-y-0.5 mt-0.5">
            {rootDocs.map((doc) => renderDocTreeItem(doc))}

            {rootDocs.length === 0 && (
              <button
                type="button"
                onClick={() => handleCreateNewPage(null)}
                className="w-full py-2.5 px-2 border border-dashed border-[#E4E4E7] rounded-lg text-center text-xs text-[#71717A] hover:text-[#364BEB] hover:border-[#364BEB] transition-colors"
              >
                + New page
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Footer Profile & Settings */}
      <div className="p-3 border-t border-[#E8E8EC] flex items-center justify-between bg-[#FBFBFC]">
        <div className="flex items-center gap-2 overflow-hidden">
          <img
            src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
            alt=""
            className="h-7 w-7 rounded-full object-cover border border-[#E4E4E7]"
          />
          <div className="overflow-hidden">
            <div className="text-xs font-semibold text-[#18181B] truncate">
              {user?.name}
            </div>
            <div className="text-[10px] text-[#71717A] truncate">{user?.jobTitle || user?.email}</div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenSettings}
            className="p-1.5 rounded-md hover:bg-[#F0F0F3] text-[#71717A] hover:text-[#18181B]"
            title="Settings"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={logout}
            className="p-1.5 rounded-md hover:bg-[#F0F0F3] text-[#71717A] hover:text-[#DC2626]"
            title="Log out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
