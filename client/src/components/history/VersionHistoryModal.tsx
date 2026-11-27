import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { DocumentVersion } from '../../types';
import api from '../../services/api';
import {
  History,
  X,
  RotateCcw,
  Calendar,
  User,
  PlusCircle,
  AlertTriangle,
} from 'lucide-react';

interface Props {
  documentId: string;
  isOpen: boolean;
  onClose: () => void;
  onRestored: () => void;
}

export const VersionHistoryModal: React.FC<Props> = ({
  documentId,
  isOpen,
  onClose,
  onRestored,
}) => {
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<DocumentVersion | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [newSnapshotTitle, setNewSnapshotTitle] = useState('');
  const [showCreateSnapshot, setShowCreateSnapshot] = useState(false);

  const fetchVersions = async () => {
    try {
      const { versions } = await api.getVersions(documentId);
      setVersions(versions);
      if (versions.length > 0 && !selectedVersion) {
        setSelectedVersion(versions[0]);
      }
    } catch (err) {
      console.error('Failed to load version history:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchVersions();
    }
  }, [documentId, isOpen]);

  const handleCreateSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { version } = await api.createVersionSnapshot(
        documentId,
        newSnapshotTitle || 'Manual Snapshot',
        'Snapshot taken by user'
      );
      setVersions([version, ...versions]);
      setSelectedVersion(version);
      setNewSnapshotTitle('');
      setShowCreateSnapshot(false);
    } catch (err) {
      console.error('Failed to create snapshot:', err);
    }
  };

  const handleRestore = async () => {
    if (!selectedVersion) return;
    setIsRestoring(true);
    try {
      await api.restoreVersion(documentId, selectedVersion.id);

      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.6 },
      });

      setShowConfirm(false);
      onRestored();
      onClose();
    } catch (err) {
      console.error('Failed to restore version:', err);
    } finally {
      setIsRestoring(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="relative w-full max-w-4xl h-[600px] bg-white border border-[#E4E4E7] rounded-xl shadow-modal flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-3.5 border-b border-[#E8E8EC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#364BEB]" />
            <h2 className="font-semibold text-sm text-[#18181B]">Version History & Snapshots</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCreateSnapshot(!showCreateSnapshot)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F4F4F6] text-[#27272A] hover:bg-[#EAEAEA] transition-colors"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Take Snapshot</span>
            </button>

            <button
              onClick={onClose}
              className="p-1 rounded-md text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F6]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Snapshot Creator Bar */}
        {showCreateSnapshot && (
          <form
            onSubmit={handleCreateSnapshot}
            className="p-3 bg-[#FBFBFC] border-b border-[#E8E8EC] flex items-center gap-2"
          >
            <input
              type="text"
              value={newSnapshotTitle}
              onChange={(e) => setNewSnapshotTitle(e.target.value)}
              placeholder="Snapshot description (e.g. Pre-review draft)..."
              className="flex-1 text-xs px-3 py-1.5 rounded-md border border-[#E4E4E7] bg-white focus:outline-none focus:ring-1 focus:ring-[#364BEB]"
              autoFocus
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-semibold rounded-md bg-[#364BEB] text-white hover:bg-[#2B3AD4]"
            >
              Save Snapshot
            </button>
          </form>
        )}

        {/* Split View */}
        <div className="flex-1 flex overflow-hidden">
          {/* Timeline List */}
          <div className="w-68 border-r border-[#E8E8EC] overflow-y-auto p-2 space-y-1 bg-[#FBFBFC]">
            <div className="text-[10px] font-semibold text-[#A1A1AA] uppercase tracking-wider px-2 py-1">
              Timeline ({versions.length})
            </div>

            {versions.map((ver) => {
              const isSelected = selectedVersion?.id === ver.id;
              return (
                <button
                  key={ver.id}
                  type="button"
                  onClick={() => setSelectedVersion(ver)}
                  className={`w-full text-left p-2.5 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-white shadow-xs border border-[#364BEB]/40 text-[#18181B]'
                      : 'hover:bg-[#F0F0F3] text-[#52525B]'
                  }`}
                >
                  <div className="font-semibold text-xs truncate">{ver.title}</div>
                  <div className="flex items-center gap-1.5 text-[10px] text-[#A1A1AA] mt-1">
                    <Calendar className="h-3 w-3" />
                    <span>
                      {new Date(ver.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {ver.createdBy && (
                    <div className="flex items-center gap-1.5 text-[10px] text-[#71717A] mt-0.5">
                      <User className="h-3 w-3" />
                      <span>{ver.createdBy.name}</span>
                    </div>
                  )}
                </button>
              );
            })}

            {versions.length === 0 && (
              <div className="py-8 text-center text-xs text-[#A1A1AA]">
                No snapshots yet
              </div>
            )}
          </div>

          {/* Right Preview */}
          <div className="flex-1 flex flex-col overflow-hidden bg-white p-6">
            {selectedVersion ? (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E8EC]">
                  <div>
                    <h3 className="font-bold text-base text-[#18181B]">
                      {selectedVersion.title}
                    </h3>
                    <p className="text-xs text-[#71717A] mt-0.5">
                      Recorded on {new Date(selectedVersion.createdAt).toLocaleString()} by{' '}
                      <span className="font-semibold text-[#18181B]">
                        {selectedVersion.createdBy?.name || 'Collaborator'}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowConfirm(true)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#364BEB] text-white hover:bg-[#2B3AD4] shadow-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restore this Version</span>
                  </button>
                </div>

                {/* Preview Frame */}
                <div className="flex-1 overflow-y-auto mt-4 p-4 rounded-lg border border-[#E8E8EC] bg-[#FAFAFA] text-xs text-[#27272A] font-mono leading-relaxed">
                  <pre className="whitespace-pre-wrap font-sans text-xs">
                    {selectedVersion.content ? (() => {
                      try {
                        const parsed = JSON.parse(selectedVersion.content);
                        return JSON.stringify(parsed, null, 2);
                      } catch {
                        return selectedVersion.content;
                      }
                    })() : 'No content snapshot recorded'}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-[#A1A1AA] text-xs">
                Select a version from the timeline to preview
              </div>
            )}
          </div>
        </div>

        {/* Restore Confirmation Dialog */}
        {showConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-xs">
            <div className="w-full max-w-sm p-6 rounded-xl bg-white border border-[#E4E4E7] shadow-modal text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF3C7] text-amber-600 mb-3">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h4 className="text-sm font-bold text-[#18181B]">
                Restore this version?
              </h4>
              <p className="text-xs text-[#71717A] mt-1.5 mb-5">
                The document will be restored to "{selectedVersion?.title}". Your current document state is automatically backed up.
              </p>

              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowConfirm(false)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E4E4E7] hover:bg-[#F4F4F6]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isRestoring}
                  onClick={handleRestore}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#364BEB] text-white hover:bg-[#2B3AD4]"
                >
                  {isRestoring ? 'Restoring...' : 'Restore Version'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
