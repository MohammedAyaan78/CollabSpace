import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { WorkspaceSidebar } from '../components/layout/WorkspaceSidebar';
import { SettingsModal } from '../components/layout/SettingsModal';
import { NotificationPopover } from '../components/notifications/NotificationPopover';
import api from '../services/api';
import { Workspace } from '../types';
import {
  Plus,
  Users,
  FileText,
  UserPlus,
  ArrowRight,
  Shield,
  Clock,
} from 'lucide-react';

export const WorkspaceOverviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentWorkspace,
    selectWorkspace,
    documents,
    createDocument,
  } = useWorkspaceStore();

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('MEMBER');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWs = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const { workspace } = await api.getWorkspace(id);
      setWorkspace(workspace);
      selectWorkspace(workspace);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWs();
  }, [id]);

  const handleCreateDoc = async () => {
    try {
      const doc = await createDocument(null, 'Untitled', '📄');
      navigate(`/document/${doc.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !workspace) return;

    try {
      await api.inviteMember(workspace.id, inviteEmail.trim(), inviteRole);
      setShowInviteModal(false);
      setInviteEmail('');
      fetchWs();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAFAFA] text-[#18181B] font-sans">
      <WorkspaceSidebar onOpenSettings={() => setIsSettingsOpen(true)} />

      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        {/* Header */}
        <header className="sticky top-0 z-30 h-13 border-b border-[#E8E8EC] bg-white/90 backdrop-blur-md px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#18181B]">
            <span>{workspace?.icon || '🚀'}</span>
            <span>{workspace?.name || 'Workspace'}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationPopover />
            <button
              onClick={handleCreateDoc}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#364BEB] text-white hover:bg-[#2B3AD4] shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Document</span>
            </button>
          </div>
        </header>

        <main className="max-w-5xl w-full mx-auto px-6 py-8 space-y-7 flex-1">
          {/* Workspace Banner */}
          <div className="p-6 rounded-xl bg-white border border-[#E8E8EC] shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-xl bg-[#F4F4F6] text-2xl flex items-center justify-center shrink-0 border border-[#E8E8EC]">
                {workspace?.icon || '🚀'}
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#18181B]">
                  {workspace?.name}
                </h1>
                <p className="text-xs text-[#71717A] mt-1 max-w-lg">
                  {workspace?.description || 'Shared team workspace for documents, notes, and specifications.'}
                </p>
              </div>
            </div>

            <div>
              <button
                onClick={() => setShowInviteModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFAFA] text-[#27272A] hover:bg-[#F4F4F6] border border-[#E4E4E7] shadow-xs"
              >
                <UserPlus className="h-3.5 w-3.5 text-[#71717A]" />
                <span>Invite Member</span>
              </button>
            </div>
          </div>

          {/* Team Members Section */}
          <section className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Team Members ({workspace?.members?.length || 1})
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
              {workspace?.members?.map((member) => (
                <div
                  key={member.id}
                  className="p-3 rounded-lg bg-white border border-[#E8E8EC] flex items-center gap-2.5 shadow-subtle"
                >
                  <img
                    src={member.user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.user.name}`}
                    alt=""
                    className="h-8 w-8 rounded-full object-cover border border-[#E4E4E7]"
                  />
                  <div className="overflow-hidden">
                    <div className="text-xs font-semibold truncate text-[#18181B]">
                      {member.user.name}
                    </div>
                    <div className="text-[10px] text-[#71717A] flex items-center gap-1 mt-0.5">
                      <Shield className="h-3 w-3 text-[#364BEB]" />
                      <span>{member.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Workspace Documents */}
          <section className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Documents ({documents.length})
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => navigate(`/document/${doc.id}`)}
                  className="p-3.5 rounded-lg bg-white border border-[#E8E8EC] hover:border-[#364BEB] hover:shadow-subtle cursor-pointer transition-colors group flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xl mb-1.5 inline-block">{doc.icon || '📄'}</span>
                    <h3 className="font-semibold text-xs text-[#18181B] group-hover:text-[#364BEB] transition-colors truncate">
                      {doc.title}
                    </h3>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0F0F3] flex items-center justify-between text-[11px] text-[#A1A1AA]">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(doc.updatedAt).toLocaleDateString()}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
          <div className="w-full max-w-sm p-6 rounded-xl bg-white border border-[#E4E4E7] shadow-modal">
            <h3 className="font-semibold text-sm text-[#18181B] mb-1">Invite Member</h3>
            <p className="text-xs text-[#71717A] mb-4">
              Add a teammate to collaborate on this workspace.
            </p>

            <form onSubmit={handleInviteSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-[#27272A] block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#364BEB]"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#27272A] block mb-1">
                  Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] font-medium"
                >
                  <option value="MEMBER">Member (Can create & edit)</option>
                  <option value="ADMIN">Admin (Can manage workspace)</option>
                  <option value="GUEST">Guest (Read only)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E4E7] hover:bg-[#F4F4F6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#364BEB] text-white hover:bg-[#2B3AD4]"
                >
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};
