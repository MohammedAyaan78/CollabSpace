import { User, Workspace, DocumentItem, DocumentComment, DocumentVersion, AppNotification, PermissionLevel } from '../types';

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
    } catch (networkErr: any) {
      throw new Error(`Unable to connect to CollabSpace server (${API_BASE}). Please check your connection or backend server status.`);
    }

    const text = await response.text();
    let data: any = null;

    if (text && text.trim().length > 0) {
      try {
        data = JSON.parse(text);
      } catch {
        // If the response is HTML or non-JSON (e.g. from a Vercel 404/rewrite or proxy error)
        if (!response.ok) {
          throw new Error(`Server returned HTTP ${response.status}: ${response.statusText || 'Error'}`);
        }
        throw new Error('Received non-JSON response from server. Check backend URL configuration.');
      }
    }

    if (!response.ok) {
      const errorMsg = data?.error || data?.message || `Request failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return (data || {}) as T;
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(payload: { email: string; password: string; name: string; jobTitle?: string }) {
    return this.request<{ token: string; user: User; workspace: Workspace }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getCurrentUser() {
    return this.request<{ user: User }>('/auth/me');
  }

  async updateProfile(payload: Partial<User>) {
    return this.request<{ user: User }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async getDemoUsers() {
    return this.request<{ demoUsers: User[] }>('/auth/demo-users');
  }

  async demoLogin(email: string) {
    return this.request<{ token: string; user: User }>('/auth/demo-login', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  // Workspaces
  async getWorkspaces() {
    return this.request<{ workspaces: Workspace[] }>('/workspaces');
  }

  async getWorkspace(id: string) {
    return this.request<{ workspace: Workspace }>(`/workspaces/${id}`);
  }

  async createWorkspace(payload: { name: string; description?: string; icon?: string }) {
    return this.request<{ workspace: Workspace }>('/workspaces', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateWorkspace(id: string, payload: { name?: string; description?: string; icon?: string }) {
    return this.request<{ workspace: Workspace }>(`/workspaces/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async inviteMember(workspaceId: string, email: string, role: string) {
    return this.request<{ message: string; member?: any }>(`/workspaces/${workspaceId}/invite`, {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    });
  }

  async updateMemberRole(workspaceId: string, memberId: string, role: string) {
    return this.request<{ message: string }>(`/workspaces/${workspaceId}/members/${memberId}`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }

  async removeMember(workspaceId: string, memberId: string) {
    return this.request<{ message: string }>(`/workspaces/${workspaceId}/members/${memberId}`, {
      method: 'DELETE',
    });
  }

  // Documents
  async getWorkspaceDocuments(workspaceId: string) {
    return this.request<{ documents: DocumentItem[] }>(`/documents/workspace/${workspaceId}`);
  }

  async getDocument(id: string) {
    return this.request<{ document: DocumentItem }>(`/documents/${id}`);
  }

  async createDocument(payload: { workspaceId: string; parentId?: string | null; title?: string; icon?: string }) {
    return this.request<{ document: DocumentItem }>('/documents', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateDocument(id: string, payload: Partial<DocumentItem>) {
    return this.request<{ document: DocumentItem }>(`/documents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async deleteDocument(id: string) {
    return this.request<{ message: string }>(`/documents/${id}`, {
      method: 'DELETE',
    });
  }

  async duplicateDocument(id: string) {
    return this.request<{ document: DocumentItem }>(`/documents/${id}/duplicate`, {
      method: 'POST',
    });
  }

  async setDocumentPermission(documentId: string, userId: string, role: PermissionLevel) {
    return this.request<{ permission: any }>(`/documents/${documentId}/permissions`, {
      method: 'POST',
      body: JSON.stringify({ userId, role }),
    });
  }

  async removeDocumentPermission(documentId: string, userId: string) {
    return this.request<{ message: string }>(`/documents/${documentId}/permissions/${userId}`, {
      method: 'DELETE',
    });
  }

  // Comments
  async getComments(documentId: string) {
    return this.request<{ comments: DocumentComment[] }>(`/comments/document/${documentId}`);
  }

  async createComment(documentId: string, payload: { content: string; blockId?: string; selectedText?: string }) {
    return this.request<{ comment: DocumentComment }>(`/comments/document/${documentId}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async replyComment(commentId: string, content: string) {
    return this.request<{ reply: any }>(`/comments/${commentId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }

  async toggleResolveComment(commentId: string) {
    return this.request<{ comment: DocumentComment }>(`/comments/${commentId}/resolve`, {
      method: 'PATCH',
    });
  }

  async deleteComment(commentId: string) {
    return this.request<{ message: string }>(`/comments/${commentId}`, {
      method: 'DELETE',
    });
  }

  // Version History
  async getVersions(documentId: string) {
    return this.request<{ versions: DocumentVersion[] }>(`/versions/document/${documentId}`);
  }

  async createVersionSnapshot(documentId: string, title?: string, changeSummary?: string) {
    return this.request<{ version: DocumentVersion }>(`/versions/document/${documentId}`, {
      method: 'POST',
      body: JSON.stringify({ title, changeSummary }),
    });
  }

  async restoreVersion(documentId: string, versionId: string) {
    return this.request<{ message: string; document: DocumentItem }>(
      `/versions/document/${documentId}/restore/${versionId}`,
      { method: 'POST' }
    );
  }

  // Notifications
  async getNotifications() {
    return this.request<{ notifications: AppNotification[]; unreadCount: number }>('/notifications');
  }

  async markNotificationRead(id: string) {
    return this.request<{ success: boolean }>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  async markAllNotificationsRead() {
    return this.request<{ success: boolean }>('/notifications/mark-all-read', {
      method: 'POST',
    });
  }

  // Global Search
  async search(query: string, workspaceId?: string) {
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    if (workspaceId) params.append('workspaceId', workspaceId);
    return this.request<any>(`/search?${params.toString()}`);
  }
}

export const api = new ApiService();
export default api;

