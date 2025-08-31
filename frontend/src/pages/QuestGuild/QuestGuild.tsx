import { AlertTriangle, CheckCircle, Clock, Plus, Scroll, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../store/authStore';
import { useQuestStore } from '../../store/questStore';
import './QuestGuild.css';

const QuestGuild: React.FC = () => {
  const { quests, fetchQuests, createQuest, completeQuest, deleteQuest } = useQuestStore();
  const { addExp } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'auto' | 'manual'>('auto');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newQuest, setNewQuest] = useState({
    title: '',
    description: '',
    dueDate: '',
    rewardExp: 50,
  });

  useEffect(() => {
    fetchQuests();
  }, []);

  const autoQuests = quests.filter(q => q.type === 'auto');
  const manualQuests = quests.filter(q => q.type === 'manual');
  const activeQuests = (activeTab === 'auto' ? autoQuests : manualQuests).filter(q => q.status === 'active');

  const handleCreateQuest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await createQuest({
      ...newQuest,
      type: 'manual',
      status: 'active',
    });

    setNewQuest({
      title: '',
      description: '',
      dueDate: '',
      rewardExp: 50,
    });
    setShowCreateForm(false);
    toast.success('新しいクエストが作成されました！');
  };

  const handleCompleteQuest = async (questId: string, rewardExp: number) => {
    await completeQuest(questId);
    addExp(rewardExp);
    toast.success(`クエスト完了！${rewardExp} EXP を獲得しました！`);
  };

  const handleDeleteQuest = async (questId: string) => {
    if (window.confirm('このクエストを削除しますか？')) {
      await deleteQuest(questId);
      toast.success('クエストを削除しました');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return '期限切れ';
    if (diffDays === 0) return '今日';
    if (diffDays === 1) return '明日';
    return `${diffDays}日後`;
  };

  const getQuestPriority = (dueDate: string) => {
    const date = new Date(dueDate);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'overdue';
    if (diffDays <= 1) return 'urgent';
    if (diffDays <= 3) return 'important';
    return 'normal';
  };

  return (
    <div className="quest-guild">
      <div className="quest-header">
        <h1 className="page-title">
          <Scroll className="title-icon" />
          クエストギルド
        </h1>
        <p className="page-subtitle">あなたの冒険を管理しましょう</p>
      </div>

      <div className="quest-tabs">
        <button
          className={`tab-button ${activeTab === 'auto' ? 'active' : ''}`}
          onClick={() => setActiveTab('auto')}
        >
          <Scroll size={16} />
          勅令クエスト
          <span className="quest-count">{autoQuests.length}</span>
        </button>
        <button
          className={`tab-button ${activeTab === 'manual' ? 'active' : ''}`}
          onClick={() => setActiveTab('manual')}
        >
          <Plus size={16} />
          フリークエスト
          <span className="quest-count">{manualQuests.length}</span>
        </button>
      </div>

      <div className="quest-content">
        {activeTab === 'manual' && (
          <div className="quest-actions">
            <button
              className="fantasy-button create-quest-btn"
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              <Plus size={16} />
              新しいクエストを作成
            </button>
          </div>
        )}

        {showCreateForm && activeTab === 'manual' && (
          <div className="quest-form-container fantasy-card">
            <h3 className="form-title">新しいクエストを作成</h3>
            <form onSubmit={handleCreateQuest} className="quest-form">
              <div className="form-group">
                <label htmlFor="title">クエスト名</label>
                <input
                  type="text"
                  id="title"
                  value={newQuest.title}
                  onChange={(e) => setNewQuest({ ...newQuest, title: e.target.value })}
                  className="fantasy-input"
                  placeholder="例：○○のSPI対策をする"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">詳細説明</label>
                <textarea
                  id="description"
                  value={newQuest.description}
                  onChange={(e) => setNewQuest({ ...newQuest, description: e.target.value })}
                  className="fantasy-input"
                  placeholder="クエストの詳細を記入してください"
                  rows={3}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="dueDate">期限</label>
                  <input
                    type="date"
                    id="dueDate"
                    value={newQuest.dueDate}
                    onChange={(e) => setNewQuest({ ...newQuest, dueDate: e.target.value })}
                    className="fantasy-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="rewardExp">報酬EXP</label>
                  <input
                    type="number"
                    id="rewardExp"
                    value={newQuest.rewardExp}
                    onChange={(e) => setNewQuest({ ...newQuest, rewardExp: parseInt(e.target.value) })}
                    className="fantasy-input"
                    min="10"
                    max="500"
                    step="10"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="fantasy-button">
                  クエストを作成
                </button>
                <button
                  type="button"
                  className="fantasy-button secondary"
                  onClick={() => setShowCreateForm(false)}
                >
                  キャンセル
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="quest-list">
          {activeTab === 'auto' && autoQuests.length === 0 && (
            <div className="empty-state">
              <Scroll size={48} className="empty-icon" />
              <h3>勅令クエストはありません</h3>
              <p>システムが自動的に新しいクエストを生成します</p>
            </div>
          )}

          {activeTab === 'manual' && manualQuests.length === 0 && (
            <div className="empty-state">
              <Plus size={48} className="empty-icon" />
              <h3>フリークエストはありません</h3>
              <p>新しいクエストを作成して冒険を始めましょう！</p>
            </div>
          )}

          {activeQuests.map((quest) => {
            const priority = getQuestPriority(quest.dueDate);
            return (
              <div key={quest.id} className={`quest-item ${priority}`}>
                <div className="quest-status">
                  {priority === 'overdue' && <AlertTriangle size={20} className="status-icon overdue" />}
                  {priority === 'urgent' && <Clock size={20} className="status-icon urgent" />}
                  {priority === 'important' && <Clock size={20} className="status-icon important" />}
                  {priority === 'normal' && <Clock size={20} className="status-icon normal" />}
                </div>

                <div className="quest-main">
                  <div className="quest-header-info">
                    <h3 className="quest-title">{quest.title}</h3>
                    <div className="quest-meta">
                      <span className="quest-type">
                        {quest.type === 'auto' ? '勅令' : 'フリー'}
                      </span>
                      <span className="quest-due">
                        期限: {formatDate(quest.dueDate)}
                      </span>
                      <span className="quest-reward">
                        報酬: {quest.rewardExp} EXP
                      </span>
                    </div>
                  </div>

                  {quest.description && (
                    <div className="quest-description">
                      {quest.description}
                    </div>
                  )}
                </div>

                <div className="quest-actions">
                  <button
                    className="action-button complete"
                    onClick={() => handleCompleteQuest(quest.id, quest.rewardExp)}
                    title="クエスト完了"
                  >
                    <CheckCircle size={18} />
                  </button>

                  {quest.type === 'manual' && (
                    <button
                      className="action-button delete"
                      onClick={() => handleDeleteQuest(quest.id)}
                      title="クエスト削除"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuestGuild;
