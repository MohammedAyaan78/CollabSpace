import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import {
  X,
  User,
  Building,
  Check,
  Palette,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const COLOR_PALETTE = [
  '#364BEB', // Refined Indigo
  '#EC4899', // Pink
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#EF4444', // Red
  '#3B82F6', // Blue
];

export const SettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { user, updateProfile } = useAuthStore();
  const { currentWorkspace } = useWorkspaceStore();

  const [activeTab, setActiveTab] = useState<'profile' | 'workspace'>('profile');
  const [name, setName] = useState(user?.name || '');
  const [jobTitle, setJobTitle] = useState(user?.jobTitle || '');
  const [selectedColor, setSelectedColor] = useState(user?.color || '#364BEB');
  const [workspaceName, setWorkspaceName] = useState(currentWorkspace?.name || '');
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        name,
        jobTitle,
        color: selectedColor,
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="w-full max-w-xl bg-white border border-[#E4E4E7] rounded-xl shadow-modal overflow-hidden flex flex-col h-[460px]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E8E8EC] flex items-center justify-between">
          <h2 className="font-semibold text-xs text-[#18181B]">Settings</h2>
          <button
            onClick={onClose}
            className="p-1 rounded text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body Split */}
        <div className="flex-1 flex overflow-hidden">
          <div className="w-44 border-r border-[#E8E8EC] p-2 space-y-1 bg-[#FBFBFC]">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'profile'
                  ? 'bg-[#EBF0FF] text-[#18181B] font-semibold'
                  : 'text-[#52525B] hover:bg-[#F0F0F3]'
              }`}
            >
              <User className="h-3.5 w-3.5 text-[#71717A]" />
              <span>Profile</span>
            </button>

            <button
              onClick={() => setActiveTab('workspace')}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'workspace'
                  ? 'bg-[#EBF0FF] text-[#18181B] font-semibold'
                  : 'text-[#52525B] hover:bg-[#F0F0F3]'
              }`}
            >
              <Building className="h-3.5 w-3.5 text-[#71717A]" />
              <span>Workspace</span>
            </button>
          </div>

          {/* Right Content */}
          <div className="flex-1 overflow-y-auto p-5">
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <img
                    src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
                    alt=""
                    className="h-12 w-12 rounded-full object-cover border"
                    style={{ borderColor: selectedColor }}
                  />
                  <div>
                    <h3 className="font-semibold text-sm text-[#18181B]">{user?.name}</h3>
                    <p className="text-xs text-[#71717A]">{user?.email}</p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#27272A] block mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#364BEB]"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#27272A] block mb-1">
                    Job Title / Role
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#364BEB]"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#27272A] block mb-2">
                    Live Presence Cursor Color
                  </label>
                  <div className="flex items-center gap-2">
                    {COLOR_PALETTE.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        className={`h-6 w-6 rounded-full flex items-center justify-center transition-transform ${
                          selectedColor === c ? 'scale-110 ring-2 ring-offset-2 ring-[#364BEB]' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c }}
                      >
                        {selectedColor === c && <Check className="h-3 w-3 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-between border-t border-[#E8E8EC]">
                  {isSaved ? (
                    <span className="text-xs text-[#047857] font-medium flex items-center gap-1">
                      <Check className="h-3 w-3" /> Saved successfully
                    </span>
                  ) : <span />}

                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#364BEB] text-white hover:bg-[#2B3AD4]"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'workspace' && (
              <div className="space-y-4">
                <h3 className="font-semibold text-xs text-[#18181B]">Workspace Details</h3>
                <div>
                  <label className="text-xs font-medium text-[#27272A] block mb-1">
                    Workspace Name
                  </label>
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] focus:outline-none"
                  />
                </div>

                <div className="p-3 rounded-lg border border-[#E8E8EC] bg-[#FAFAFA] text-xs">
                  <div className="font-medium text-[#18181B]">
                    Workspace Slug
                  </div>
                  <div className="text-[#71717A] font-mono mt-0.5">{currentWorkspace?.slug}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
