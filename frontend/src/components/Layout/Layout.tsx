import {
    BookOpen,
    Calendar,
    Crown,
    Home,
    LogOut,
    Map,
    Scroll,
    User,
    Zap
} from 'lucide-react';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const navigationItems = [
    { path: '/', icon: Home, label: '冒険の拠点', description: 'ダッシュボード' },
    { path: '/quests', icon: Scroll, label: 'クエストギルド', description: 'タスク管理' },
    { path: '/schedule', icon: Calendar, label: '旅の計画表', description: 'スケジュール' },
    { path: '/companies', icon: Map, label: 'ワールドマップ', description: '企業管理' },
    { path: '/skills', icon: BookOpen, label: '冒険者の酒場', description: 'スキル・成長' },
    { path: '/profile', icon: User, label: 'プロフィール', description: 'アカウント設定' },
  ];

  const handleLogout = () => {
    logout();
  };

  const expPercentage = user ? (user.exp / user.maxExp) * 100 : 0;

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h1 className="app-title">
            <Crown className="crown-icon" />
            就活クエスト
          </h1>
          
          {user && (
            <div className="user-status">
              <div className="avatar-container">
                <div className="avatar">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="level-badge">Lv.{user.level}</div>
              </div>
              
              <div className="user-info">
                <h3 className="user-name">{user.name}</h3>
                {user.activeTitle && (
                  <div className="active-title">『{user.activeTitle}』</div>
                )}
                
                <div className="exp-container">
                  <div className="exp-bar">
                    <div 
                      className="exp-fill"
                      style={{ width: `${expPercentage}%` }}
                    />
                  </div>
                  <div className="exp-text">
                    <Zap size={12} />
                    {user.exp} / {user.maxExp} EXP
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <button
                key={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <Icon size={20} />
                <div className="nav-item-content">
                  <span className="nav-label">{item.label}</span>
                  <span className="nav-description">{item.description}</span>
                </div>
              </button>
            );
          })}
          
          <button className="nav-item logout" onClick={handleLogout}>
            <LogOut size={20} />
            <div className="nav-item-content">
              <span className="nav-label">ログアウト</span>
              <span className="nav-description">冒険を終了</span>
            </div>
          </button>
        </div>
      </nav>

      <main className="main-content">
        <div className="content-container">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
