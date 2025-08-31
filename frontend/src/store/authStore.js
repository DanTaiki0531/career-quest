import { create } from 'zustand';

export const useAuthStore = create((set, get) => {
  const token = localStorage.getItem('token');
  
  return {
    user: null,
    isAuthenticated: !!token,
    token: token,
    initialized: false,

    initialize: () => {
      const token = localStorage.getItem('token');
      if (token) {
        set({
          isAuthenticated: true,
          token: token,
          initialized: true,
        });
      } else {
        set({
          initialized: true,
        });
      }
    },

    login: async (name, password) => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name, password }),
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

    register: async (name, password) => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name, password }),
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

    updateUser: (userData) => {
      const currentUser = get().user;
      if (currentUser) {
        set({
          user: { ...currentUser, ...userData },
        });
      }
    },

    addExp: (amount) => {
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
            maxExp: Math.floor(100 * Math.pow(1.2, newLevel - 1)),
          },
        });
      }
    },
  };
});
