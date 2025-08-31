import {
    AlertCircle,
    Award,
    Calendar,
    CheckCircle,
    Clock,
    Gift,
    Star,
    Target,
    TrendingUp
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../store/authStore';
import { useCompanyStore } from '../../store/companyStore';
import { useQuestStore } from '../../store/questStore';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user, addExp } = useAuthStore();
  const { quests, fetchQuests } = useQuestStore();
  const { companies, fetchCompanies } = useCompanyStore();
  const [hasClaimedDailyBonus, setHasClaimedDailyBonus] = useState(false);
  const [mainQuest, setMainQuest] = useState('第一志望企業からの内定獲得');

  useEffect(() => {
    fetchQuests();
    fetchCompanies();
    
    // ログインボーナスの確認
    const lastClaimedDate = localStorage.getItem('lastDailyBonus');
    const today = new Date().toDateString();
    
    if (lastClaimedDate !== today) {
      // デイリーボーナス付与
      const bonusExp = Math.floor(Math.random() * 50) + 25; // 25-75 EXP
      addExp(bonusExp);
      toast.success(`🎁 ログインボーナス！${bonusExp} EXP を獲得しました！`);
      localStorage.setItem('lastDailyBonus', today);
      setHasClaimedDailyBonus(true);
    }
  }, []);

  const activeQuests = quests.filter(q => q.status === 'active');
  const completedQuestsToday = quests.filter(q => 
    q.status === 'completed' && 
    new Date(q.createdAt).toDateString() === new Date().toDateString()
  );

  const upcomingEvents = [
    { id: 1, title: '○○株式会社 面接', date: '明日 14:00', type: 'interview' },
    { id: 2, title: '△△会社 ES締切', date: '3日後', type: 'deadline' },
    { id: 3, title: '就活セミナー', date: '1週間後', type: 'event' },
  ];

  const achievements = [
    { title: 'コミュニケーターの達人', description: '面接を10回完了', unlocked: true },
    { title: '情報収集マスター', description: '企業を20社登録', unlocked: false },
    { title: '継続は力なり', description: '7日連続ログイン', unlocked: true },
  ];

  const stats = {
    totalCompanies: companies.length,
    applicationsThisWeek: companies.filter(c => c.status !== 'not-applied').length,
    interviewsPassed: companies.filter(c => c.status === 'interview' || c.status === 'offer').length,
    offersReceived: companies.filter(c => c.status === 'offer').length,
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="page-title">
          <Target className="title-icon" />
          冒険の拠点
        </h1>
        <p className="page-subtitle">あなたの就活の進捗を確認しましょう</p>
      </div>

      <div className="dashboard-grid">
        {/* メインクエスト */}
        <div className="dashboard-card main-quest-card">
          <div className="card-header">
            <h2 className="card-title">
              <Star className="card-icon" />
              メインクエスト
            </h2>
          </div>
          <div className="main-quest-content">
            <div className="quest-text">{mainQuest}</div>
            <button 
              className="fantasy-button edit-quest-btn"
              onClick={() => {
                const newQuest = prompt('新しい目標を設定してください:', mainQuest);
                if (newQuest) setMainQuest(newQuest);
              }}
            >
              目標を変更
            </button>
          </div>
        </div>

        {/* 統計情報 */}
        <div className="dashboard-card stats-card">
          <div className="card-header">
            <h2 className="card-title">
              <TrendingUp className="card-icon" />
              冒険の記録
            </h2>
          </div>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{stats.totalCompanies}</div>
              <div className="stat-label">登録企業数</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.applicationsThisWeek}</div>
              <div className="stat-label">応募済み</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.interviewsPassed}</div>
              <div className="stat-label">面接進行中</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.offersReceived}</div>
              <div className="stat-label">内定獲得</div>
            </div>
          </div>
        </div>

        {/* 今日のクエスト */}
        <div className="dashboard-card quests-card">
          <div className="card-header">
            <h2 className="card-title">
              <CheckCircle className="card-icon" />
              今日のクエスト
            </h2>
          </div>
          <div className="quests-content">
            {activeQuests.slice(0, 3).map((quest) => (
              <div key={quest.id} className="quest-item">
                <div className="quest-info">
                  <div className="quest-title">{quest.title}</div>
                  <div className="quest-reward">報酬: {quest.rewardExp} EXP</div>
                </div>
                <div className="quest-due">
                  {new Date(quest.dueDate) < new Date() ? (
                    <AlertCircle size={16} className="overdue-icon" />
                  ) : (
                    <Clock size={16} className="pending-icon" />
                  )}
                </div>
              </div>
            ))}
            {activeQuests.length === 0 && (
              <div className="no-quests">
                新しいクエストを作成しましょう！
              </div>
            )}
          </div>
        </div>

        {/* 近日予定 */}
        <div className="dashboard-card events-card">
          <div className="card-header">
            <h2 className="card-title">
              <Calendar className="card-icon" />
              近日の予定
            </h2>
          </div>
          <div className="events-content">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="event-item">
                <div className={`event-type-icon ${event.type}`}>
                  {event.type === 'interview' && '⚔️'}
                  {event.type === 'deadline' && '⏳'}
                  {event.type === 'event' && '📜'}
                </div>
                <div className="event-info">
                  <div className="event-title">{event.title}</div>
                  <div className="event-date">{event.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 称号・実績 */}
        <div className="dashboard-card achievements-card">
          <div className="card-header">
            <h2 className="card-title">
              <Award className="card-icon" />
              称号と実績
            </h2>
          </div>
          <div className="achievements-content">
            {achievements.map((achievement, index) => (
              <div key={index} className={`achievement-item ${achievement.unlocked ? 'unlocked' : 'locked'}`}>
                <div className="achievement-icon">
                  {achievement.unlocked ? '🏆' : '🔒'}
                </div>
                <div className="achievement-info">
                  <div className="achievement-title">{achievement.title}</div>
                  <div className="achievement-description">{achievement.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 今日の成果 */}
        <div className="dashboard-card daily-progress-card">
          <div className="card-header">
            <h2 className="card-title">
              <Gift className="card-icon" />
              今日の成果
            </h2>
          </div>
          <div className="daily-progress-content">
            <div className="progress-item">
              <span>完了したクエスト:</span>
              <span className="progress-value">{completedQuestsToday.length}</span>
            </div>
            <div className="progress-item">
              <span>獲得EXP:</span>
              <span className="progress-value">
                {completedQuestsToday.reduce((total, quest) => total + quest.rewardExp, 0)} EXP
              </span>
            </div>
            {hasClaimedDailyBonus && (
              <div className="daily-bonus-claimed">
                ✨ デイリーボーナス受取済み
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
