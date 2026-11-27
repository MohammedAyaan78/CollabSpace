import { create } from 'zustand';
import { User } from '../types';
import api from '../services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  demoUsers: User[];
  login: (email: string, pass: string) => Promise<void>;
  register: (payload: { email: string; password: string; name: string; jobTitle?: string }) => Promise<void>;
  demoLogin: (email: string) => Promise<void>;
  logout: () => void;
  fetchCurrentUser: () => Promise<void>;
  fetchDemoUsers: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('nexvia_auth_token'),
  isLoading: true,
  demoUsers: [],

  fetchCurrentUser: async () => {
    const token = localStorage.getItem('nexvia_auth_token');
    if (!token) {
      set({ user: null, isLoading: false });
      return;
    }
    try {
      const { user } = await api.getCurrentUser();
      set({ user, isLoading: false });
    } catch {
      localStorage.removeItem('nexvia_auth_token');
      set({ user: null, token: null, isLoading: false });
    }
  },

  fetchDemoUsers: async () => {
    try {
      const { demoUsers } = await api.getDemoUsers();
      set({ demoUsers });
    } catch {
      // ignore
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const { token, user } = await api.login(email, password);
      localStorage.setItem('nexvia_auth_token', token);
      set({ token, user, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  demoLogin: async (email) => {
    set({ isLoading: true });
    try {
      const { token, user } = await api.demoLogin(email);
      localStorage.setItem('nexvia_auth_token', token);
      set({ token, user, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  register: async (payload) => {
    set({ isLoading: true });
    try {
      const { token, user } = await api.register(payload);
      localStorage.setItem('nexvia_auth_token', token);
      set({ token, user, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('nexvia_auth_token');
    set({ user: null, token: null });
  },

  updateProfile: async (data) => {
    const { user } = await api.updateProfile(data);
    set({ user });
  },
}));

