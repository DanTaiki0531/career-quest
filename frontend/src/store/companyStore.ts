import { create } from 'zustand';

export interface Company {
  id: string;
  name: string;
  url: string;
  status: 'not-applied' | 'screening' | 'interview' | 'offer' | 'rejected';
  priority: 'S' | 'A' | 'B' | 'C';
  notes: {
    targetProfile: string;
    businessContent: string;
    desiredPosition: string;
    location: string;
    other: string;
  };
  credentials: {
    loginUrl: string;
    username: string;
    password: string;
  };
  files: Array<{
    id: string;
    name: string;
    path: string;
    uploadedAt: string;
  }>;
  createdAt: string;
}

interface CompanyState {
  companies: Company[];
  loading: boolean;
  error: string | null;
  fetchCompanies: () => Promise<void>;
  createCompany: (company: Omit<Company, 'id' | 'createdAt'>) => Promise<void>;
  updateCompany: (id: string, updates: Partial<Company>) => Promise<void>;
  deleteCompany: (id: string) => Promise<void>;
  updateStatus: (id: string, status: Company['status']) => Promise<void>;
}

export const useCompanyStore = create<CompanyState>((set, get) => ({
  companies: [],
  loading: false,
  error: null,

  fetchCompanies: async () => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/companies`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const companies = await response.json();
        set({ companies, loading: false });
      } else {
        set({ error: '企業データの取得に失敗しました', loading: false });
      }
    } catch (error) {
      set({ error: 'ネットワークエラーが発生しました', loading: false });
    }
  },

  createCompany: async (companyData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/companies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(companyData),
      });

      if (response.ok) {
        const newCompany = await response.json();
        set((state) => ({
          companies: [...state.companies, newCompany],
        }));
      }
    } catch (error) {
      set({ error: '企業の追加に失敗しました' });
    }
  },

  updateCompany: async (id, updates) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/companies/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const updatedCompany = await response.json();
        set((state) => ({
          companies: state.companies.map(company =>
            company.id === id ? updatedCompany : company
          ),
        }));
      }
    } catch (error) {
      set({ error: '企業情報の更新に失敗しました' });
    }
  },

  deleteCompany: async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/companies/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        set((state) => ({
          companies: state.companies.filter(company => company.id !== id),
        }));
      }
    } catch (error) {
      set({ error: '企業の削除に失敗しました' });
    }
  },

  updateStatus: async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/companies/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        set((state) => ({
          companies: state.companies.map(company =>
            company.id === id ? { ...company, status } : company
          ),
        }));
      }
    } catch (error) {
      set({ error: 'ステータスの更新に失敗しました' });
    }
  },
}));
