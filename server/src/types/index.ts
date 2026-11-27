import { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  color: string;
  jobTitle?: string | null;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export type PermissionLevel = 'VIEW' | 'COMMENT' | 'EDIT';
export type WorkspaceRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'GUEST';

