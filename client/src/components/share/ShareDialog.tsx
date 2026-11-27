import React, { useState } from 'react';
import { DocumentItem, PermissionLevel } from '../../types';
import api from '../../services/api';
import {
  Share2,
  X,
  Copy,
  Check,
  Globe,
  Lock,
  UserPlus,
  Shield,
} from 'lucide-react';

interface Props {
  document: DocumentItem;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export const ShareDialog: React.FC<Props> = ({
  document,
  isOpen,
  onClose,
  onUpdated,
}) => {
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<PermissionLevel>('EDIT');
  const [isPublic, setIsPublic] = useState(document.isPublic);
  const [publicRole, setPublicRole] = useState<PermissionLevel>(document.publicRole || 'VIEW');
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    const url = `${window.location.origin}/document/${document.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTogglePublic = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.checked;
    setIsPublic(val);
    try {
      await api.updateDocument(document.id, { isPublic: val, publicRole });
      onUpdated();
    } catch (err) {
      console.error('Failed to toggle public share:', err);
    }
  };

  const handleChangePublicRole = async (role: PermissionLevel) => {
    setPublicRole(role);
    try {
      await api.updateDocument(document.id, { publicRole: role });
      onUpdated();
    } catch (err) {
      console.error('Failed to update public role:', err);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSubmitting(true);
    try {
      await api.inviteMember(
        document.workspaceId,
        email.trim(),
        selectedRole === 'EDIT' ? 'MEMBER' : 'GUEST'
      );
      setEmail('');
      onUpdated();
    } catch (err) {
      console.error('Failed to invite collaborator:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="w-full max-w-md bg-white border border-[#E4E4E7] rounded-xl shadow-modal overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E8E8EC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-[#364BEB]" />
            <h2 className="font-semibold text-xs text-[#18181B]">Share Document</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Email Invite Box */}
          <form onSubmit={handleInvite} className="space-y-1.5">
            <label className="text-xs font-medium text-[#27272A]">
              Invite Collaborator
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="flex-1 text-xs px-3 py-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#364BEB]"
              />

              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as PermissionLevel)}
                className="text-xs px-2 py-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] font-medium"
              >
                <option value="EDIT">Can edit</option>
                <option value="COMMENT">Can comment</option>
                <option value="VIEW">Can view</option>
              </select>

              <button
                type="submit"
                disabled={!email.trim() || isSubmitting}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#364BEB] text-white hover:bg-[#2B3AD4] disabled:opacity-40"
              >
                Invite
              </button>
            </div>
          </form>

          {/* Public Link Sharing */}
          <div className="p-3.5 rounded-lg border border-[#E8E8EC] bg-[#FAFAFA] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded bg-white border border-[#E4E4E7] text-[#52525B]">
                  {isPublic ? <Globe className="h-3.5 w-3.5 text-[#364BEB]" /> : <Lock className="h-3.5 w-3.5" />}
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#18181B]">Public Link</div>
                  <div className="text-[11px] text-[#71717A]">
                    {isPublic ? 'Anyone with the link can view/edit' : 'Restricted to workspace members'}
                  </div>
                </div>
              </div>

              {/* Clean toggle switch */}
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={handleTogglePublic}
                  className="sr-only peer"
                />
                <div className="w-8 h-4.5 bg-[#E4E4E7] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#D4D4D8] after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-[#364BEB]"></div>
              </label>
            </div>

            {isPublic && (
              <div className="pt-2 border-t border-[#E8E8EC] flex items-center justify-between">
                <span className="text-[11px] text-[#71717A]">Public access:</span>
                <div className="flex items-center gap-1">
                  {(['VIEW', 'COMMENT', 'EDIT'] as PermissionLevel[]).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleChangePublicRole(role)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                        publicRole === role
                          ? 'bg-[#364BEB] text-white'
                          : 'bg-white border border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F6]'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Copy Link Action */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-[#71717A]">
              Quick share link for this document
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E4E4E7] bg-white hover:bg-[#F4F4F6] text-[#27272A] shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" />
                  <span className="text-[#047857]">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#71717A]" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
