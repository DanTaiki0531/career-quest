import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  level: number;
  exp: number;
  maxExp?: number;
  avatarData?: {
    hairStyle: string;
    outfit: string;
    accessory: string;
  };
  titles?: string[];
  activeTitle?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  initialized: boolean;
  login: (name: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, password: string) => Promise<boolean>;
  updateUser: (userData: Partial<User>) => void;
  addExp: (amount: number) => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  return {
    user: null,
    isAuthenticated: false,
    token: null,
    initialized: false,

    initialize: () => {
      try {
        const token = localStorage.getItem('token');
        console.log('Auth initialize: token found:', !!token);
        
        if (token) {
          set({
            isAuthenticated: true,
            token: token,
            initialized: true,
          });
          console.log('Auth initialized: isAuthenticated=true');
        } else {
          set({
            isAuthenticated: false,
            token: null,
            initialized: true,
          });
          console.log('Auth initialized: isAuthenticated=false');
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        set({
          isAuthenticated: false,
          token: null,
          initialized: true,
        });
      }
    },

    login: async (name: string, password: string) => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        console.log('Login: Using API URL:', apiUrl);
        const response = await fetch(`${apiUrl}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: name, password }),
        });

        const data = await response.json();
        
        if (data.success && response.ok) {
          localStorage.setItem('token', data.data.token);
          set({
            user: data.data.user,
            isAuthenticated: true,
            token: data.data.token,
          });
          return true;
        }
        return false;
      } catch (error) {
        console.error('Login error:', error);
        return false;
      }
    },

    logout: () => {
      localStorage.removeItem('token');
      set({
        user: null,
        isAuthenticated: false,
        token: null,
      });
    },

    register: async (name: string, password: string) => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        console.log('Register: Using API URL:', apiUrl);
        const response = await fetch(`${apiUrl}/api/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: name, name, password }),
        });

        const data = await response.json();
        
        if (data.success && response.ok) {
          localStorage.setItem('token', data.data.token);
          set({
            user: data.data.user,
            isAuthenticated: true,
            token: data.data.token,
          });
          return true;
        }
        return false;
      } catch (error) {
        console.error('Register error:', error);
        return false;
      }
    },

    updateUser: (userData: Partial<User>) => {
      const currentUser = get().user;
      if (currentUser) {
        set({
          user: { ...currentUser, ...userData },
        });
      }
    },

    addExp: (amount: number) => {
      const currentUser = get().user;
      if (currentUser) {
        const newExp = currentUser.exp + amount;
        let newLevel = currentUser.level;
        let remainingExp = newExp;
        const maxExp = currentUser.maxExp || 100;

        // レベルアップ計算
        while (remainingExp >= maxExp) {
          remainingExp -= maxExp;
          newLevel++;
        }

        set({
          user: {
            ...currentUser,
            level: newLevel,
            exp: remainingExp,
            maxExp: Math.floor(100 * Math.pow(1.2, newLevel - 1)), // レベルごとに必要経験値増加
          },
        });
      }
    },
  };
});
