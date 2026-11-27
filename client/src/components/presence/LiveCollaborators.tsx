import React from 'react';
import { useCollabStore } from '../../store/useCollabStore';
import { useAuthStore } from '../../store/useAuthStore';
import { WifiOff, RefreshCw } from 'lucide-react';

interface Props {
  permission?: 'VIEW' | 'COMMENT' | 'EDIT';
}

export const LiveCollaborators: React.FC<Props> = ({ permission = 'EDIT' }) => {
  const { collaborators, connectionStatus } = useCollabStore();
  const { user: currentUser } = useAuthStore();

  const otherCollaborators = collaborators.filter((c) => c.id !== currentUser?.id);

  return (
    <div className="flex items-center gap-2.5">
      {/* Connection Status Badge */}
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-[#E8E8EC] bg-white text-[#52525B]">
        {connectionStatus === 'connected' ? (
          <>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]"></span>
            </span>
            <span>Live Sync</span>
          </>
        ) : connectionStatus === 'connecting' ? (
          <>
            <RefreshCw className="h-3 w-3 animate-spin text-amber-500" />
            <span className="text-amber-600">Connecting</span>
          </>
        ) : (
          <>
            <WifiOff className="h-3 w-3 text-red-500" />
            <span className="text-red-500">Offline</span>
          </>
        )}
      </div>

      {/* Permission indicator if not full edit */}
      {permission !== 'EDIT' && (
        <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
          {permission === 'COMMENT' ? 'Comment Only' : 'Read Only'}
        </span>
      )}

      {/* Collaborators Avatar Stack */}
      <div className="flex items-center -space-x-1.5 overflow-hidden pl-0.5">
        {currentUser && (
          <div
            className="relative group rounded-full ring-2 ring-white z-10"
            title={`${currentUser.name} (You)`}
          >
            <img
              src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.name}`}
              alt={currentUser.name}
              className="h-6 w-6 rounded-full object-cover border"
              style={{ borderColor: currentUser.color || '#364BEB' }}
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full border border-white"
              style={{ backgroundColor: currentUser.color || '#364BEB' }}
            />
          </div>
        )}

        {otherCollaborators.slice(0, 4).map((collab, index) => (
          <div
            key={collab.id || index}
            className="relative group rounded-full ring-2 ring-white"
            title={collab.name}
            style={{ zIndex: 9 - index }}
          >
            <img
              src={collab.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${collab.name}`}
              alt={collab.name}
              className="h-6 w-6 rounded-full object-cover border"
              style={{ borderColor: collab.color || '#EC4899' }}
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full border border-white"
              style={{ backgroundColor: collab.color || '#EC4899' }}
            />
          </div>
        ))}

        {otherCollaborators.length > 4 && (
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E4E4E7] text-[10px] font-bold text-[#52525B] ring-2 ring-white">
            +{otherCollaborators.length - 4}
          </div>
        )}
      </div>
    </div>
  );
};
