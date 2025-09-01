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

// API Response type for quest
interface APIQuest {
  id: string;
  title: string;
  description?: string;
  status: string;
  deadline?: string;
  exp_reward?: number;
  created_at?: string;
}

export const useQuestStore = create<QuestState>()((set) => ({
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
        const data = await response.json();
        if (data.success && data.data.quests) {
          // APIレスポンスの形式を内部形式に変換
          const quests = data.data.quests.map((quest: APIQuest) => ({
            id: quest.id,
            title: quest.title,
            description: quest.description || '',
            type: 'auto' as const, // APIからのクエストは勅令クエストとして扱う
            status: quest.status === '完了' ? 'completed' : 'active' as const,
            dueDate: quest.deadline ? new Date(quest.deadline).toISOString().split('T')[0] : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            rewardExp: quest.exp_reward || 50,
            createdAt: quest.created_at || new Date().toISOString(),
          }));
          set({ quests, loading: false });
        } else {
          set({ quests: [], loading: false });
        }
      } else {
        set({ error: 'クエストの取得に失敗しました', loading: false });
      }
    } catch (error) {
      console.error('Quest fetch error:', error);
      set({ error: 'ネットワークエラーが発生しました', loading: false });
    }
  },

  createQuest: async (questData: Omit<Quest, 'id' | 'createdAt'>) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/quests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: questData.title,
          description: questData.description,
          type: questData.type === 'auto' ? 'メイン' : 'サブ',
          category: 'その他',
          difficulty: 1,
          expReward: questData.rewardExp,
          deadline: questData.dueDate,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data.quest) {
          const newQuest: Quest = {
            id: data.data.quest.id || Date.now().toString(),
            title: questData.title,
            description: questData.description,
            type: questData.type,
            status: questData.status,
            dueDate: questData.dueDate,
            rewardExp: questData.rewardExp,
            createdAt: new Date().toISOString(),
          };
          set((state) => ({
            quests: [...state.quests, newQuest],
          }));
        }
      }
    } catch (error) {
      console.error('Quest creation error:', error);
      set({ error: 'クエストの作成に失敗しました' });
    }
  },

  completeQuest: async (questId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/quests/${questId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: '完了' }),
      });

      if (response.ok) {
        set((state) => ({
          quests: state.quests.map((quest) =>
            quest.id === questId ? { ...quest, status: 'completed' as const } : quest
          ),
        }));
      }
    } catch (error) {
      console.error('Quest completion error:', error);
      set({ error: 'クエストの完了に失敗しました' });
    }
  },

  deleteQuest: async (questId: string) => {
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
          quests: state.quests.filter((quest) => quest.id !== questId),
        }));
      }
    } catch (error) {
      console.error('Quest deletion error:', error);
      set({ error: 'クエストの削除に失敗しました' });
    }
  },
}));
