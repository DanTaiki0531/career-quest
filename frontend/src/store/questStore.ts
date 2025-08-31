import { create } from 'zustand';

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'auto' | 'manual';
  status: 'active' | 'completed' | 'failed';
  dueDate: string;
  rewardExp: number;
  createdAt: string;
}

interface QuestState {
  quests: Quest[];
  loading: boolean;
  error: string | null;
  fetchQuests: () => Promise<void>;
  createQuest: (quest: Omit<Quest, 'id' | 'createdAt'>) => Promise<void>;
  completeQuest: (questId: string) => Promise<void>;
  deleteQuest: (questId: string) => Promise<void>;
}

export const useQuestStore = create<QuestState>((set, get) => ({
  quests: [],
  loading: false,
  error: null,

  fetchQuests: async () => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/quests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const quests = await response.json();
        set({ quests, loading: false });
      } else {
        set({ error: 'クエストの取得に失敗しました', loading: false });
      }
    } catch (error) {
      set({ error: 'ネットワークエラーが発生しました', loading: false });
    }
  },

  createQuest: async (questData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/quests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(questData),
      });

      if (response.ok) {
        const newQuest = await response.json();
        set((state) => ({
          quests: [...state.quests, newQuest],
        }));
      }
    } catch (error) {
      set({ error: 'クエストの作成に失敗しました' });
    }
  },

  completeQuest: async (questId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/quests/${questId}/complete`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        set((state) => ({
          quests: state.quests.map(quest =>
            quest.id === questId ? { ...quest, status: 'completed' } : quest
          ),
        }));
      }
    } catch (error) {
      set({ error: 'クエストの完了に失敗しました' });
    }
  },

  deleteQuest: async (questId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/quests/${questId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        set((state) => ({
          quests: state.quests.filter(quest => quest.id !== questId),
        }));
      }
    } catch (error) {
      set({ error: 'クエストの削除に失敗しました' });
    }
  },
}));
