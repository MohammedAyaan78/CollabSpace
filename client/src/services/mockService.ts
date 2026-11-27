import { User, Workspace, DocumentItem, DocumentComment, DocumentVersion, AppNotification, PermissionLevel } from '../types';

export const DEMO_USERS: User[] = [
  {
    id: 'user_alex',
    email: 'alex@nexvia.io',
    name: 'Alex Rivera',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    color: '#6366F1',
    jobTitle: 'Principal Product Architect',
  },
  {
    id: 'user_sarah',
    email: 'sarah@nexvia.io',
    name: 'Sarah Chen',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    color: '#EC4899',
    jobTitle: 'Lead Product Designer',
  },
  {
    id: 'user_marcus',
    email: 'marcus@nexvia.io',
    name: 'Marcus Vance',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    color: '#10B981',
    jobTitle: 'Staff Distributed Systems Engineer',
  },
  {
    id: 'user_elena',
    email: 'elena@nexvia.io',
    name: 'Elena Rostova',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    color: '#F59E0B',
    jobTitle: 'VP of Product Strategy',
  },
];

const INITIAL_WORKSPACE: Workspace = {
  id: 'ws_studio',
  name: 'CollabSpace Studio',
  slug: 'collabspace-studio',
  description: 'The core workspace for collaborative ideas, documents, and specifications.',
  icon: '🌌',
  ownerId: DEMO_USERS[0].id,
  owner: DEMO_USERS[0],
  currentUserRole: 'OWNER',
  members: [
    { id: 'm1', workspaceId: 'ws_studio', userId: DEMO_USERS[0].id, role: 'OWNER', user: DEMO_USERS[0], createdAt: new Date().toISOString() },
    { id: 'm2', workspaceId: 'ws_studio', userId: DEMO_USERS[1].id, role: 'ADMIN', user: DEMO_USERS[1], createdAt: new Date().toISOString() },
    { id: 'm3', workspaceId: 'ws_studio', userId: DEMO_USERS[2].id, role: 'MEMBER', user: DEMO_USERS[2], createdAt: new Date().toISOString() },
    { id: 'm4', workspaceId: 'ws_studio', userId: DEMO_USERS[3].id, role: 'GUEST', user: DEMO_USERS[3], createdAt: new Date().toISOString() },
  ],
  _count: {
    documents: 4,
    members: 4,
  },
  createdAt: new Date().toISOString(),
};

const INITIAL_DOCS: DocumentItem[] = [
  {
    id: 'doc_roadmap',
    workspaceId: 'ws_studio',
    title: '🚀 Product Vision & 2027 Roadmap',
    icon: '🗺️',
    isStarred: true,
    isArchived: false,
    isPublic: true,
    publicRole: 'VIEW',
    userPermission: 'EDIT',
    lastEditedById: DEMO_USERS[0].id,
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'CollabSpace: Vision & Product Roadmap' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'CollabSpace is built to unify document authoring, real-time presence, and engineering-grade workflows. Inspired by the calm typography of Notion and the interactive presence of Figma.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Strategic Pillars' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Conflict-Free Synchronization: Powered by Yjs CRDT.' }] }],
            },
            {
              type: 'listItem',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Linear-Inspired Aesthetics: Minimal, focused light theme.' }] }],
            },
            {
              type: 'listItem',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Multi-Tier Permissions: View, Comment, and Edit levels.' }] }],
            },
          ],
        },
      ],
    }),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { comments: 2, versions: 2 },
  },
  {
    id: 'doc_crdt',
    workspaceId: 'ws_studio',
    title: '⚡ Real-Time Collaboration & CRDT Architecture',
    icon: '⚡',
    isStarred: true,
    isArchived: false,
    isPublic: true,
    publicRole: 'VIEW',
    userPermission: 'EDIT',
    lastEditedById: DEMO_USERS[2].id,
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Yjs CRDT & WebSocket Synchronization' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Every document in CollabSpace is backed by a decentralized conflict-free replicated data type (CRDT). Edits converge deterministically across all connected peers.',
            },
          ],
        },
      ],
    }),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { comments: 1, versions: 1 },
  },
  {
    id: 'doc_design',
    workspaceId: 'ws_studio',
    title: '🎨 Design System & Linear-Inspired Aesthetic',
    icon: '🎨',
    isStarred: false,
    isArchived: false,
    isPublic: true,
    publicRole: 'COMMENT',
    userPermission: 'EDIT',
    lastEditedById: DEMO_USERS[1].id,
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Design Tokens & Typography' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Clean warm off-whites (#FAFAFA, #FFFFFF), deep charcoal (#18181B) for high legibility, and refined indigo (#364BEB) for active accents.',
            },
          ],
        },
      ],
    }),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { comments: 0, versions: 1 },
  },
  {
    id: 'doc_security',
    workspaceId: 'ws_studio',
    title: '🔒 Security, Permissions & Cryptographic Audit Trails',
    icon: '🔒',
    isStarred: false,
    isArchived: false,
    isPublic: false,
    publicRole: 'VIEW',
    userPermission: 'EDIT',
    lastEditedById: DEMO_USERS[3].id,
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Enterprise Security Architecture' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'JWT authentication, Argon2/bcrypt password hashing, rate limiting, and granular permission enforcement at both HTTP and WebSocket layers.',
            },
          ],
        },
      ],
    }),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { comments: 0, versions: 1 },
  },
];

class MockService {
  private getStorage<T>(key: string, defaultValue: T): T {
    try {
      const stored = localStorage.getItem(`collabspace_mock_${key}`);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(`collabspace_mock_${key}`, JSON.stringify(value));
    } catch {
      // ignore
    }
  }

  getCurrentUser(): User {
    const user = this.getStorage<User | null>('current_user', DEMO_USERS[0]);
    return user || DEMO_USERS[0];
  }

  login(email: string, _password?: string): { token: string; user: User } {
    const user = DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase()) || {
      id: `user_${Date.now()}`,
      email,
      name: email.split('@')[0],
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${email}`,
      color: '#364BEB',
      jobTitle: 'Member',
    };
    this.setStorage('current_user', user);
    return { token: 'mock_jwt_token_' + user.id, user };
  }

  register(payload: { email: string; name: string; jobTitle?: string }): { token: string; user: User; workspace: Workspace } {
    const user: User = {
      id: `user_${Date.now()}`,
      email: payload.email,
      name: payload.name || payload.email.split('@')[0],
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${payload.name}`,
      color: '#364BEB',
      jobTitle: payload.jobTitle || 'Product Member',
    };
    this.setStorage('current_user', user);
    const workspace = this.getWorkspaces()[0] || INITIAL_WORKSPACE;
    return { token: 'mock_jwt_token_' + user.id, user, workspace };
  }

  getDemoUsers(): User[] {
    return DEMO_USERS;
  }

  getWorkspaces(): Workspace[] {
    return this.getStorage<Workspace[]>('workspaces', [INITIAL_WORKSPACE]);
  }

  getWorkspace(id: string): Workspace {
    const wsList = this.getWorkspaces();
    return wsList.find((w) => w.id === id) || INITIAL_WORKSPACE;
  }

  createWorkspace(payload: { name: string; description?: string; icon?: string }): Workspace {
    const wsList = this.getWorkspaces();
    const currentUser = this.getCurrentUser();
    const newWs: Workspace = {
      id: `ws_${Date.now()}`,
      name: payload.name,
      slug: payload.name.toLowerCase().replace(/\s+/g, '-'),
      description: payload.description,
      icon: payload.icon || '📁',
      ownerId: currentUser.id,
      owner: currentUser,
      currentUserRole: 'OWNER',
      members: [
        {
          id: `m_${Date.now()}`,
          workspaceId: `ws_${Date.now()}`,
          userId: currentUser.id,
          role: 'OWNER',
          user: currentUser,
          createdAt: new Date().toISOString(),
        },
      ],
      _count: { documents: 0, members: 1 },
      createdAt: new Date().toISOString(),
    };
    wsList.push(newWs);
    this.setStorage('workspaces', wsList);
    return newWs;
  }

  getDocuments(workspaceId: string): DocumentItem[] {
    const docs = this.getStorage<DocumentItem[]>('documents', INITIAL_DOCS);
    return docs.filter((d) => d.workspaceId === workspaceId && !d.isArchived);
  }

  getDocument(id: string): DocumentItem {
    const docs = this.getStorage<DocumentItem[]>('documents', INITIAL_DOCS);
    const found = docs.find((d) => d.id === id);
    if (!found) {
      return INITIAL_DOCS[0];
    }
    return found;
  }

  createDocument(payload: { workspaceId: string; title?: string; icon?: string; parentId?: string | null }): DocumentItem {
    const docs = this.getStorage<DocumentItem[]>('documents', INITIAL_DOCS);
    const currentUser = this.getCurrentUser();
    const newDoc: DocumentItem = {
      id: `doc_${Date.now()}`,
      workspaceId: payload.workspaceId,
      parentId: payload.parentId,
      title: payload.title || 'Untitled',
      icon: payload.icon || '📄',
      isStarred: false,
      isArchived: false,
      isPublic: false,
      publicRole: 'VIEW',
      userPermission: 'EDIT',
      lastEditedById: currentUser.id,
      content: JSON.stringify({
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Start writing your collaborative thoughts here...' }] }],
      }),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _count: { comments: 0, versions: 0 },
    };
    docs.unshift(newDoc);
    this.setStorage('documents', docs);
    return newDoc;
  }

  updateDocument(id: string, payload: Partial<DocumentItem>): DocumentItem {
    const docs = this.getStorage<DocumentItem[]>('documents', INITIAL_DOCS);
    const index = docs.findIndex((d) => d.id === id);
    if (index !== -1) {
      docs[index] = { ...docs[index], ...payload, updatedAt: new Date().toISOString() };
      this.setStorage('documents', docs);
      return docs[index];
    }
    return INITIAL_DOCS[0];
  }

  deleteDocument(id: string): void {
    let docs = this.getStorage<DocumentItem[]>('documents', INITIAL_DOCS);
    docs = docs.filter((d) => d.id !== id);
    this.setStorage('documents', docs);
  }

  getComments(docId: string): DocumentComment[] {
    const key = `comments_${docId}`;
    return this.getStorage<DocumentComment[]>(key, [
      {
        id: 'c1',
        documentId: docId,
        authorId: DEMO_USERS[1].id,
        author: DEMO_USERS[1],
        content: 'Love the minimalist interface and real-time cursor responsiveness!',
        isResolved: false,
        replies: [
          {
            id: 'r1',
            commentId: 'c1',
            authorId: DEMO_USERS[0].id,
            author: DEMO_USERS[0],
            content: 'Agreed! The Yjs CRDT sync ensures zero merge conflicts.',
            createdAt: new Date().toISOString(),
          },
        ],
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  addComment(docId: string, payload: { content: string; blockId?: string; selectedText?: string }): DocumentComment {
    const key = `comments_${docId}`;
    const comments = this.getComments(docId);
    const currentUser = this.getCurrentUser();
    const newComment: DocumentComment = {
      id: `c_${Date.now()}`,
      documentId: docId,
      authorId: currentUser.id,
      author: currentUser,
      content: payload.content,
      blockId: payload.blockId,
      selectedText: payload.selectedText,
      isResolved: false,
      replies: [],
      createdAt: new Date().toISOString(),
    };
    comments.push(newComment);
    this.setStorage(key, comments);
    return newComment;
  }

  toggleResolveComment(commentId: string): DocumentComment {
    // Find in all cached comments
    for (const doc of INITIAL_DOCS) {
      const key = `comments_${doc.id}`;
      const comments = this.getComments(doc.id);
      const target = comments.find((c) => c.id === commentId);
      if (target) {
        target.isResolved = !target.isResolved;
        this.setStorage(key, comments);
        return target;
      }
    }
    return {
      id: commentId,
      documentId: 'doc_roadmap',
      authorId: DEMO_USERS[0].id,
      author: DEMO_USERS[0],
      content: 'Resolved',
      isResolved: true,
      replies: [],
      createdAt: new Date().toISOString(),
    };
  }

  getVersions(docId: string): DocumentVersion[] {
    const key = `versions_${docId}`;
    return this.getStorage<DocumentVersion[]>(key, [
      {
        id: 'v2',
        documentId: docId,
        createdById: DEMO_USERS[0].id,
        createdBy: DEMO_USERS[0],
        title: 'Initial Architecture Baseline',
        changeSummary: 'Added strategic pillars and design system specifications',
        content: JSON.stringify({ type: 'doc', content: [] }),
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 'v1',
        documentId: docId,
        createdById: DEMO_USERS[1].id,
        createdBy: DEMO_USERS[1],
        title: 'Draft Document Creation',
        changeSummary: 'Document initialized',
        content: JSON.stringify({ type: 'doc', content: [] }),
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
    ]);
  }

  createVersion(docId: string, title?: string, changeSummary?: string): DocumentVersion {
    const key = `versions_${docId}`;
    const versions = this.getVersions(docId);
    const currentUser = this.getCurrentUser();
    const doc = this.getDocument(docId);
    const newVer: DocumentVersion = {
      id: `v_${Date.now()}`,
      documentId: docId,
      createdById: currentUser.id,
      createdBy: currentUser,
      title: title || `Version ${versions.length + 1}`,
      changeSummary: changeSummary || 'Manual snapshot save',
      content: doc.content || '',
      createdAt: new Date().toISOString(),
    };
    versions.unshift(newVer);
    this.setStorage(key, versions);
    return newVer;
  }

  getNotifications(): { notifications: AppNotification[]; unreadCount: number } {
    return {
      notifications: [
        {
          id: 'n1',
          userId: DEMO_USERS[0].id,
          title: 'Welcome to CollabSpace',
          message: 'Explore documents, collaborate in real time, and customize your workspace.',
          type: 'DOCUMENT_UPDATE',
          isRead: false,
          createdAt: new Date().toISOString(),
        },
      ],
      unreadCount: 1,
    };
  }
}

export const mockService = new MockService();
