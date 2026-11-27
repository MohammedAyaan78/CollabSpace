import { create } from 'zustand';
import { CollaboratorPresence } from '../types';

interface CollabState {
  collaborators: CollaboratorPresence[];
  connectionStatus: 'connected' | 'connecting' | 'offline';
  setConnectionStatus: (status: 'connected' | 'connecting' | 'offline') => void;
  setCollaborators: (users: CollaboratorPresence[]) => void;
  updateCollaboratorCursor: (id: string, cursor: { x: number; y: number } | null) => void;
  removeCollaborator: (id: string) => void;
}

export const useCollabStore = create<CollabState>((set) => ({
  collaborators: [],
  connectionStatus: 'connecting',

  setConnectionStatus: (status) => set({ connectionStatus: status }),

  setCollaborators: (users) => set({ collaborators: users }),

  updateCollaboratorCursor: (id, cursor) =>
    set((state) => ({
      collaborators: state.collaborators.map((c) =>
        c.id === id ? { ...c, cursor, lastSeen: Date.now() } : c
      ),
    })),

  removeCollaborator: (id) =>
    set((state) => ({
      collaborators: state.collaborators.filter((c) => c.id !== id),
    })),
}));

