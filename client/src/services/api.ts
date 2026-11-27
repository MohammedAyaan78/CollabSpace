import { User, Workspace, DocumentItem, DocumentComment, DocumentVersion, AppNotification, PermissionLevel } from '../types';
import { mockService, DEMO_USERS } from './mockService';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

class ApiService {
  private getToken(): string | null {
    return localStorage.getItem('nexvia_auth_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let response: Response;
    try {
      response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });
    } catch {
      // Network error or backend unreachable — signal fallback
      throw new Error('BACKEND_UNREACHABLE');
    }

    // 405 Method Not Allowed or 404 Not Found on static host (e.g. Vercel static deployment)
    if (response.status === 405 || response.status === 404) {
      throw new Error('STATIC_HOST_FALLBACK');
    }

    const text = await response.text();
    let data: any = null;

    if (text && text.trim().length > 0) {
      try {
        data = JSON.parse(text);
      } catch {
        // If response is HTML from a SPA rewrite
        throw new Error('STATIC_HOST_FALLBACK');
      }
    }

    if (!response.ok) {
      const errorMsg = data?.error || data?.message || `Request failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return (data || {}) as T;
  }

  // Auth
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    try {
      return await this.request<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return mockService.login(email, password);
      }
      throw err;
    }
  }

  async register(payload: { email: string; password: string; name: string; jobTitle?: string }): Promise<{ token: string; user: User; workspace: Workspace }> {
    try {
      return await this.request<{ token: string; user: User; workspace: Workspace }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return mockService.register(payload);
      }
      throw err;
    }
  }

  async getCurrentUser(): Promise<{ user: User }> {
    try {
      return await this.request<{ user: User }>('/auth/me');
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { user: mockService.getCurrentUser() };
      }
      throw err;
    }
  }

  async updateProfile(payload: Partial<User>): Promise<{ user: User }> {
    try {
      return await this.request<{ user: User }>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { user: { ...mockService.getCurrentUser(), ...payload } };
      }
      throw err;
    }
  }

  async getDemoUsers(): Promise<{ demoUsers: User[] }> {
    try {
      return await this.request<{ demoUsers: User[] }>('/auth/demo-users');
    } catch {
      return { demoUsers: DEMO_USERS };
    }
  }

  async demoLogin(email: string): Promise<{ token: string; user: User }> {
    try {
      return await this.request<{ token: string; user: User }>('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return mockService.login(email);
      }
      throw err;
    }
  }

  // Workspaces
  async getWorkspaces(): Promise<{ workspaces: Workspace[] }> {
    try {
      return await this.request<{ workspaces: Workspace[] }>('/workspaces');
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { workspaces: mockService.getWorkspaces() };
      }
      throw err;
    }
  }

  async getWorkspace(id: string): Promise<{ workspace: Workspace }> {
    try {
      return await this.request<{ workspace: Workspace }>(`/workspaces/${id}`);
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { workspace: mockService.getWorkspace(id) };
      }
      throw err;
    }
  }

  async createWorkspace(payload: { name: string; description?: string; icon?: string }): Promise<{ workspace: Workspace }> {
    try {
      return await this.request<{ workspace: Workspace }>('/workspaces', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { workspace: mockService.createWorkspace(payload) };
      }
      throw err;
    }
  }

  async updateWorkspace(id: string, payload: { name?: string; description?: string; icon?: string }): Promise<{ workspace: Workspace }> {
    try {
      return await this.request<{ workspace: Workspace }>(`/workspaces/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { workspace: mockService.getWorkspace(id) };
      }
      throw err;
    }
  }

  async inviteMember(workspaceId: string, email: string, role: string) {
    try {
      return await this.request<{ message: string; member?: any }>(`/workspaces/${workspaceId}/invite`, {
        method: 'POST',
        body: JSON.stringify({ email, role }),
      });
    } catch {
      return { message: `Invitation sent to ${email} as ${role}` };
    }
  }

  async updateMemberRole(workspaceId: string, memberId: string, role: string) {
    try {
      return await this.request<{ message: string }>(`/workspaces/${workspaceId}/members/${memberId}`, {
        method: 'PUT',
        body: JSON.stringify({ role }),
      });
    } catch {
      return { message: 'Member role updated' };
    }
  }

  async removeMember(workspaceId: string, memberId: string) {
    try {
      return await this.request<{ message: string }>(`/workspaces/${workspaceId}/members/${memberId}`, {
        method: 'DELETE',
      });
    } catch {
      return { message: 'Member removed' };
    }
  }

  // Documents
  async getWorkspaceDocuments(workspaceId: string): Promise<{ documents: DocumentItem[] }> {
    try {
      return await this.request<{ documents: DocumentItem[] }>(`/documents/workspace/${workspaceId}`);
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { documents: mockService.getDocuments(workspaceId) };
      }
      throw err;
    }
  }

  async getDocument(id: string): Promise<{ document: DocumentItem }> {
    try {
      return await this.request<{ document: DocumentItem }>(`/documents/${id}`);
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { document: mockService.getDocument(id) };
      }
      throw err;
    }
  }

  async createDocument(payload: { workspaceId: string; parentId?: string | null; title?: string; icon?: string }): Promise<{ document: DocumentItem }> {
    try {
      return await this.request<{ document: DocumentItem }>('/documents', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { document: mockService.createDocument(payload) };
      }
      throw err;
    }
  }

  async updateDocument(id: string, payload: Partial<DocumentItem>): Promise<{ document: DocumentItem }> {
    try {
      return await this.request<{ document: DocumentItem }>(`/documents/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { document: mockService.updateDocument(id, payload) };
      }
      throw err;
    }
  }

  async deleteDocument(id: string): Promise<{ message: string }> {
    try {
      return await this.request<{ message: string }>(`/documents/${id}`, {
        method: 'DELETE',
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        mockService.deleteDocument(id);
        return { message: 'Document deleted successfully' };
      }
      throw err;
    }
  }

  async duplicateDocument(id: string): Promise<{ document: DocumentItem }> {
    try {
      return await this.request<{ document: DocumentItem }>(`/documents/${id}/duplicate`, {
        method: 'POST',
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        const original = mockService.getDocument(id);
        const copy = mockService.createDocument({
          workspaceId: original.workspaceId,
          title: `${original.title} (Copy)`,
          icon: original.icon || '📄',
        });
        return { document: copy };
      }
      throw err;
    }
  }

  async setDocumentPermission(documentId: string, userId: string, role: PermissionLevel) {
    try {
      return await this.request<{ permission: any }>(`/documents/${documentId}/permissions`, {
        method: 'POST',
        body: JSON.stringify({ userId, role }),
      });
    } catch {
      return { permission: { documentId, userId, role } };
    }
  }

  async removeDocumentPermission(documentId: string, userId: string) {
    try {
      return await this.request<{ message: string }>(`/documents/${documentId}/permissions/${userId}`, {
        method: 'DELETE',
      });
    } catch {
      return { message: 'Permission removed' };
    }
  }

  // Comments
  async getComments(documentId: string): Promise<{ comments: DocumentComment[] }> {
    try {
      return await this.request<{ comments: DocumentComment[] }>(`/comments/document/${documentId}`);
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { comments: mockService.getComments(documentId) };
      }
      throw err;
    }
  }

  async createComment(documentId: string, payload: { content: string; blockId?: string; selectedText?: string }): Promise<{ comment: DocumentComment }> {
    try {
      return await this.request<{ comment: DocumentComment }>(`/comments/document/${documentId}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { comment: mockService.addComment(documentId, payload) };
      }
      throw err;
    }
  }

  async replyComment(commentId: string, content: string): Promise<{ reply: any }> {
    try {
      return await this.request<{ reply: any }>(`/comments/${commentId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
    } catch {
      return {
        reply: {
          id: `r_${Date.now()}`,
          commentId,
          author: mockService.getCurrentUser(),
          content,
          createdAt: new Date().toISOString(),
        },
      };
    }
  }

  async toggleResolveComment(commentId: string): Promise<{ comment: DocumentComment }> {
    try {
      return await this.request<{ comment: DocumentComment }>(`/comments/${commentId}/resolve`, {
        method: 'PATCH',
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { comment: mockService.toggleResolveComment(commentId) };
      }
      throw err;
    }
  }

  async deleteComment(commentId: string) {
    try {
      return await this.request<{ message: string }>(`/comments/${commentId}`, {
        method: 'DELETE',
      });
    } catch {
      return { message: 'Comment deleted' };
    }
  }

  // Version History
  async getVersions(documentId: string): Promise<{ versions: DocumentVersion[] }> {
    try {
      return await this.request<{ versions: DocumentVersion[] }>(`/versions/document/${documentId}`);
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { versions: mockService.getVersions(documentId) };
      }
      throw err;
    }
  }

  async createVersionSnapshot(documentId: string, title?: string, changeSummary?: string): Promise<{ version: DocumentVersion }> {
    try {
      return await this.request<{ version: DocumentVersion }>(`/versions/document/${documentId}`, {
        method: 'POST',
        body: JSON.stringify({ title, changeSummary }),
      });
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        return { version: mockService.createVersion(documentId, title, changeSummary) };
      }
      throw err;
    }
  }

  async restoreVersion(documentId: string, versionId: string): Promise<{ message: string; document: DocumentItem }> {
    try {
      return await this.request<{ message: string; document: DocumentItem }>(
        `/versions/document/${documentId}/restore/${versionId}`,
        { method: 'POST' }
      );
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE' || err.message === 'STATIC_HOST_FALLBACK') {
        const doc = mockService.getDocument(documentId);
        return { message: 'Document restored', document: doc };
      }
      throw err;
    }
  }

  // Notifications
  async getNotifications(): Promise<{ notifications: AppNotification[]; unreadCount: number }> {
    try {
      return await this.request<{ notifications: AppNotification[]; unreadCount: number }>('/notifications');
    } catch {
      return mockService.getNotifications();
    }
  }

  async markNotificationRead(id: string) {
    try {
      return await this.request<{ success: boolean }>(`/notifications/${id}/read`, {
        method: 'PATCH',
      });
    } catch {
      return { success: true };
    }
  }

  async markAllNotificationsRead() {
    try {
      return await this.request<{ success: boolean }>('/notifications/mark-all-read', {
        method: 'POST',
      });
    } catch {
      return { success: true };
    }
  }

  // Global Search
  async search(query: string, workspaceId?: string) {
    try {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (workspaceId) params.append('workspaceId', workspaceId);
      return await this.request<any>(`/search?${params.toString()}`);
    } catch {
      const docs = mockService.getDocuments(workspaceId || 'ws_studio');
      const filtered = docs.filter((d) => d.title.toLowerCase().includes(query.toLowerCase()));
      return { documents: filtered, count: filtered.length };
    }
  }
}

export const api = new ApiService();
export default api;
