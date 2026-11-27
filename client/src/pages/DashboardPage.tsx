import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { NotificationPopover } from '../components/notifications/NotificationPopover';
import api from '../services/api';
import {
  Plus,
  Search,
  Star,
  FileText,
  Clock,
  Layers,
  FolderPlus,
  Users,
  ArrowRight,
  TrendingUp,
  Folder,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    workspaces,
    currentWorkspace,
    documents,
    fetchWorkspaces,
    createDocument,
    setCommandPaletteOpen,
  } = useWorkspaceStore();

  const [showNewWorkspaceModal, setShowNewWorkspaceModal] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [newWsDesc, setNewWsDesc] = useState('');

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const starredDocs = documents.filter((d) => d.isStarred);
  const recentDocs = [...documents].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  ).slice(0, 8);

  const handleCreateDocument = async () => {
    try {
      const doc = await createDocument(null, 'Untitled', '📄');
      navigate(`/document/${doc.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;

    try {
      const { workspace } = await api.createWorkspace({
        name: newWsName.trim(),
        description: newWsDesc.trim(),
        icon: '🚀',
      });
      await fetchWorkspaces();
      setShowNewWorkspaceModal(false);
      setNewWsName('');
      setNewWsDesc('');
      navigate(`/workspace/${workspace.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] font-sans flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#E8E8EC] bg-[#FAFAFA]/90 backdrop-blur-md px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-[#364BEB] flex items-center justify-center text-white shadow-xs">
            <Layers className="h-4 w-4" />
          </div>
          <span className="font-bold text-base tracking-tight text-[#18181B]">
            CollabSpace
          </span>
        </div>

        {/* Global Search Pill */}
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E8E8EC] bg-white text-xs text-[#71717A] hover:border-[#364BEB] hover:text-[#18181B] transition-colors w-72 shadow-xs"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="flex-1 text-left">Search documents or jump to...</span>
          <kbd className="text-[10px] bg-[#F4F4F6] text-[#71717A] px-1 rounded border border-[#E4E4E7]">
            ⌘K
          </kbd>
        </button>

        <div className="flex items-center gap-2.5">
          <NotificationPopover />

          <button
            onClick={() => handleCreateDocument()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#364BEB] text-white hover:bg-[#2B3AD4] shadow-xs transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Document</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-9 flex-1">
        {/* Welcoming Header (Not an oversized banner, clean Notion style) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E8EC]">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
              {getGreeting()}, {user?.name.split(' ')[0]}
            </h1>
            <p className="text-xs text-[#71717A] mt-1">
              Welcome to your team workspace. Pick up right where you left off.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNewWorkspaceModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E4E4E7] bg-white hover:bg-[#F4F4F6] text-[#27272A] transition-colors shadow-xs"
            >
              <FolderPlus className="h-3.5 w-3.5 text-[#71717A]" />
              <span>Create Workspace</span>
            </button>
          </div>
        </div>

        {/* Starred Documents - Small preview cards */}
        {starredDocs.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#71717A] uppercase tracking-wider">
              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
              <span>Starred Pages</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {starredDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => navigate(`/document/${doc.id}`)}
                  className="p-3.5 rounded-lg bg-white border border-[#E8E8EC] hover:border-[#364BEB] hover:shadow-subtle transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xl shrink-0">{doc.icon || '📄'}</span>
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" />
                  </div>
                  <div className="mt-2">
                    <h3 className="font-semibold text-xs text-[#18181B] truncate">
                      {doc.title}
                    </h3>
                    <div className="text-[11px] text-[#A1A1AA] mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Mixture of Document Rows & Workspaces List (Not all cards!) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Document Rows List */}
          <div className="lg:col-span-2 space-y-3">
            <div className="text-xs font-semibold text-[#71717A] uppercase tracking-wider">
              Recently Opened Documents
            </div>

            <div className="bg-white rounded-lg border border-[#E8E8EC] divide-y divide-[#F0F0F3] shadow-subtle overflow-hidden">
              {recentDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => navigate(`/document/${doc.id}`)}
                  className="px-4 py-3 flex items-center justify-between hover:bg-[#FBFBFC] cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="text-base shrink-0">{doc.icon || '📄'}</span>
                    <div className="overflow-hidden">
                      <div className="text-xs font-semibold text-[#18181B] group-hover:text-[#364BEB] transition-colors truncate">
                        {doc.title}
                      </div>
                      <div className="text-[11px] text-[#A1A1AA] mt-0.5">
                        Updated {new Date(doc.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>

                  <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA] opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}

              {recentDocs.length === 0 && (
                <div className="py-12 text-center text-xs text-[#A1A1AA]">
                  No documents found. Click "New Document" above to get started!
                </div>
              )}
            </div>
          </div>

          {/* Right Col: Team Workspaces & Activity List */}
          <div className="space-y-6">
            {/* Workspaces */}
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                Workspaces ({workspaces.length})
              </div>

              <div className="space-y-1.5">
                {workspaces.map((ws) => (
                  <div
                    key={ws.id}
                    onClick={() => navigate(`/workspace/${ws.id}`)}
                    className="p-3 rounded-lg bg-white border border-[#E8E8EC] hover:border-[#364BEB] cursor-pointer transition-colors flex items-center justify-between shadow-subtle"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <span className="text-lg">{ws.icon || '🚀'}</span>
                      <div className="overflow-hidden">
                        <div className="text-xs font-semibold text-[#18181B] truncate">
                          {ws.name}
                        </div>
                        <div className="text-[10px] text-[#71717A]">
                          {ws._count?.documents || 0} documents · {ws._count?.members || 1} members
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Activity List */}
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#71717A] uppercase tracking-wider">
                Recent Team Activity
              </div>

              <div className="bg-white p-3.5 rounded-lg border border-[#E8E8EC] space-y-3 shadow-subtle text-xs">
                <div className="flex items-start gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#10B981] mt-1.5 shrink-0" />
                  <div>
                    <span className="font-medium text-[#18181B]">Sarah Chen</span>{' '}
                    <span className="text-[#71717A]">commented on</span>{' '}
                    <span className="font-medium text-[#18181B]">Product Roadmap</span>
                    <div className="text-[10px] text-[#A1A1AA] mt-0.5">2 hours ago</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#364BEB] mt-1.5 shrink-0" />
                  <div>
                    <span className="font-medium text-[#18181B]">Alex Rivera</span>{' '}
                    <span className="text-[#71717A]">saved version snapshot</span>{' '}
                    <span className="font-medium text-[#18181B]">Initial Spec v1.0</span>
                    <div className="text-[10px] text-[#A1A1AA] mt-0.5">Yesterday</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* New Workspace Creation Modal */}
      {showNewWorkspaceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-[#E4E4E7] rounded-xl shadow-modal p-6">
            <h3 className="font-semibold text-sm text-[#18181B] mb-1">Create Workspace</h3>
            <p className="text-xs text-[#71717A] mb-4">
              Workspaces organize documents, permissions, and members for your project.
            </p>

            <form onSubmit={handleCreateWorkspace} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-[#27272A] block mb-1">
                  Workspace Name
                </label>
                <input
                  type="text"
                  required
                  value={newWsName}
                  onChange={(e) => setNewWsName(e.target.value)}
                  placeholder="e.g. Design Studio, Core Systems..."
                  className="w-full text-xs px-3 py-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#364BEB]"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#27272A] block mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={newWsDesc}
                  onChange={(e) => setNewWsDesc(e.target.value)}
                  placeholder="What is this workspace for?"
                  rows={2}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#364BEB] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNewWorkspaceModal(false)}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-[#E4E4E7] hover:bg-[#F4F4F6] text-[#27272A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#364BEB] text-white hover:bg-[#2B3AD4]"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
