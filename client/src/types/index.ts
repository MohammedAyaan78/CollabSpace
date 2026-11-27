export type PermissionLevel = 'VIEW' | 'COMMENT' | 'EDIT';
export type WorkspaceRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'GUEST';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  color: string;
  jobTitle?: string | null;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  user: User;
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon: string;
  ownerId: string;
  owner?: User;
  members?: WorkspaceMember[];
  currentUserRole?: WorkspaceRole;
  _count?: {
    documents: number;
    members: number;
  };
  createdAt: string;
}

export interface DocumentPermission {
  id: string;
  documentId: string;
  userId: string;
  role: PermissionLevel;
  user: User;
}

export interface DocumentItem {
  id: string;
  workspaceId: string;
  parentId?: string | null;
  title: string;
  icon?: string | null;
  coverUrl?: string | null;
  content?: string | null;
  yDocState?: string | null;
  isArchived: boolean;
  isStarred: boolean;
  isPublic: boolean;
  publicRole: PermissionLevel;
  userPermission?: PermissionLevel;
  lastEditedById?: string | null;
  workspace?: Workspace;
  permissions?: DocumentPermission[];
  createdAt: string;
  updatedAt: string;
  _count?: {
    comments: number;
    versions: number;
  };
}

export interface CommentReply {
  id: string;
  commentId: string;
  authorId: string;
  author: User;
  content: string;
  createdAt: string;
}

export interface DocumentComment {
  id: string;
  documentId: string;
  authorId: string;
  author: User;
  blockId?: string | null;
  selectedText?: string | null;
  content: string;
  isResolved: boolean;
  resolvedById?: string | null;
  resolvedBy?: User | null;
  replies: CommentReply[];
  createdAt: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  createdById: string;
  createdBy: User;
  title: string;
  content?: string | null;
  yDocState?: string | null;
  changeSummary?: string | null;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'INVITATION' | 'COMMENT' | 'MENTION' | 'DOCUMENT_UPDATE';
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface CollaboratorPresence {
  id: string;
  name: string;
  color: string;
  avatarUrl?: string;
  cursor?: { x: number; y: number } | null;
  activeDocId?: string;
  lastSeen?: number;
}

