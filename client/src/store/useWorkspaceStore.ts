import { create } from 'zustand';
import { Workspace, DocumentItem } from '../types';
import api from '../services/api';

interface WorkspaceState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  documents: DocumentItem[];
  currentDocument: DocumentItem | null;
  isLoadingWorkspaces: boolean;
  isLoadingDocuments: boolean;
  isSidebarOpen: boolean;
  isCommandPaletteOpen: boolean;

  fetchWorkspaces: () => Promise<void>;
  selectWorkspace: (workspace: Workspace | string) => Promise<void>;
  fetchDocuments: (workspaceId: string) => Promise<void>;
  selectDocument: (documentId: string) => Promise<void>;
  setCurrentDocument: (doc: DocumentItem | null) => void;
  createDocument: (parentId?: string | null, title?: string, icon?: string) => Promise<DocumentItem>;
  updateDocumentMeta: (id: string, updates: Partial<DocumentItem>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  duplicateDocument: (id: string) => Promise<DocumentItem>;
  toggleSidebar: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  documents: [],
  currentDocument: null,
  isLoadingWorkspaces: false,
  isLoadingDocuments: false,
  isSidebarOpen: true,
  isCommandPaletteOpen: false,

  fetchWorkspaces: async () => {
    set({ isLoadingWorkspaces: true });
    try {
      const { workspaces } = await api.getWorkspaces();
      set({ workspaces, isLoadingWorkspaces: false });
      if (workspaces.length > 0 && !get().currentWorkspace) {
        get().selectWorkspace(workspaces[0]);
      }
    } catch {
      set({ isLoadingWorkspaces: false });
    }
  },

  selectWorkspace: async (workspaceOrId) => {
    const id = typeof workspaceOrId === 'string' ? workspaceOrId : workspaceOrId.id;
    try {
      const { workspace } = await api.getWorkspace(id);
      set({ currentWorkspace: workspace });
      get().fetchDocuments(workspace.id);
    } catch (err) {
      console.error('Failed to select workspace:', err);
    }
  },

  fetchDocuments: async (workspaceId: string) => {
    set({ isLoadingDocuments: true });
    try {
      const { documents } = await api.getWorkspaceDocuments(workspaceId);
      set({ documents, isLoadingDocuments: false });
    } catch {
      set({ isLoadingDocuments: false });
    }
  },

  selectDocument: async (documentId: string) => {
    try {
      const { document } = await api.getDocument(documentId);
      set({ currentDocument: document });
    } catch (err) {
      console.error('Failed to fetch document:', err);
    }
  },

  setCurrentDocument: (doc) => {
    set({ currentDocument: doc });
  },

  createDocument: async (parentId, title, icon) => {
    const ws = get().currentWorkspace;
    if (!ws) throw new Error('No workspace selected');

    const { document } = await api.createDocument({
      workspaceId: ws.id,
      parentId,
      title: title || 'Untitled',
      icon: icon || '📄',
    });

    set((state) => ({
      documents: [document, ...state.documents],
      currentDocument: document,
    }));

    return document;
  },

  updateDocumentMeta: async (id, updates) => {
    try {
      const { document } = await api.updateDocument(id, updates);
      set((state) => ({
        documents: state.documents.map((d) => (d.id === id ? { ...d, ...document } : d)),
        currentDocument: state.currentDocument?.id === id ? { ...state.currentDocument, ...document } : state.currentDocument,
      }));
    } catch (err) {
      console.error('Failed to update document metadata:', err);
    }
  },

  deleteDocument: async (id) => {
    await api.deleteDocument(id);
    set((state) => {
      const filtered = state.documents.filter((d) => d.id !== id);
      return {
        documents: filtered,
        currentDocument: state.currentDocument?.id === id ? null : state.currentDocument,
      };
    });
  },

  duplicateDocument: async (id) => {
    const { document } = await api.duplicateDocument(id);
    set((state) => ({
      documents: [document, ...state.documents],
    }));
    return document;
  },

  toggleSidebar: () => {
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen }));
  },

  setCommandPaletteOpen: (open) => {
    set({ isCommandPaletteOpen: open });
  },
}));

