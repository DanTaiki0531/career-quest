import { Filter, Map, Plus, Search } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCompanyStore } from '../../store/companyStore';
import './CompanyMap.css';

const CompanyMap: React.FC = () => {
  const { companies, fetchCompanies } = useCompanyStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || company.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'not-applied':
        return '🏰';
      case 'screening':
        return '📝';
      case 'interview':
        return '⚔️';
      case 'offer':
        return '👑';
      case 'rejected':
        return '💀';
      default:
        return '🏰';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'not-applied':
        return '未探索';
      case 'screening':
        return '書類選考';
      case 'interview':
        return '面接進行中';
      case 'offer':
        return '内定獲得';
      case 'rejected':
        return '選考終了';
      default:
        return '不明';
    }
  };

  const getPriorityBadge = (priority: string) => {
    const badges = {
      S: { label: 'S級', color: '#dc3545' },
      A: { label: 'A級', color: '#fd7e14' },
      B: { label: 'B級', color: '#ffc107' },
      C: { label: 'C級', color: '#6c757d' }
    };
    return badges[priority as keyof typeof badges] || badges.C;
  };

  return (
    <div className="company-map">
      <div className="map-header">
        <h1 className="page-title">
          <Map className="title-icon" />
          ワールドマップ
        </h1>
        <p className="page-subtitle">冒険できる企業を探索しましょう</p>
      </div>

      <div className="map-controls">
        <div className="search-section">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="企業名で検索..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="fantasy-input search-input"
            />
          </div>

          <div className="filter-section">
            <Filter size={16} className="filter-icon" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="fantasy-input filter-select"
            >
              <option value="all">全ステータス</option>
              <option value="not-applied">未探索</option>
              <option value="screening">書類選考</option>
              <option value="interview">面接進行中</option>
              <option value="offer">内定獲得</option>
              <option value="rejected">選考終了</option>
            </select>
          </div>
        </div>

        <button className="fantasy-button add-company-btn">
          <Plus size={16} />
          新たな冒険地を発見
        </button>
      </div>

      <div className="map-stats fantasy-card">
        <div className="stat-item">
          <div className="stat-value">{companies.length}</div>
          <div className="stat-label">総発見数</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">
            {companies.filter(c => c.status === 'screening' || c.status === 'interview').length}
          </div>
          <div className="stat-label">挑戦中</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">
            {companies.filter(c => c.status === 'offer').length}
          </div>
          <div className="stat-label">攻略成功</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">
            {companies.filter(c => c.priority === 'S' || c.priority === 'A').length}
          </div>
          <div className="stat-label">高優先度</div>
        </div>
      </div>

      {filteredCompanies.length === 0 ? (
        <div className="empty-map fantasy-card">
          <div className="empty-content">
            <Map size={64} className="empty-icon" />
            <h3>まだ冒険地がありません</h3>
            <p>新しい企業を追加して冒険を始めましょう！</p>
            <button className="fantasy-button">
              <Plus size={16} />
              最初の冒険地を追加
            </button>
          </div>
        </div>
      ) : (
        <div className="company-grid">
          {filteredCompanies.map((company) => {
            const priorityBadge = getPriorityBadge(company.priority);
            
            return (
              <div
                key={company.id}
                className={`company-card ${company.status}`}
                onClick={() => navigate(`/companies/${company.id}`)}
              >
                <div className="card-header">
                  <div className="company-icon">
                    {getStatusIcon(company.status)}
                  </div>
                  <div className="priority-badge" style={{ backgroundColor: priorityBadge.color }}>
                    {priorityBadge.label}
                  </div>
                </div>

                <div className="card-content">
                  <h3 className="company-name">{company.name}</h3>
                  <div className="company-status">
                    <span className="status-label">
                      {getStatusLabel(company.status)}
                    </span>
                  </div>

                  {company.url && (
                    <div className="company-url">
                      🌐 {new URL(company.url).hostname}
                    </div>
                  )}

                  <div className="card-progress">
                    <div className="progress-dots">
                      <div className={`dot ${company.status !== 'not-applied' ? 'active' : ''}`} />
                      <div className={`dot ${company.status === 'screening' || company.status === 'interview' || company.status === 'offer' ? 'active' : ''}`} />
                      <div className={`dot ${company.status === 'interview' || company.status === 'offer' ? 'active' : ''}`} />
                      <div className={`dot ${company.status === 'offer' ? 'active' : ''}`} />
                    </div>
                  </div>
                </div>

                <div className="card-overlay">
                  <div className="overlay-content">
                    <span className="click-hint">クリックで詳細を見る</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CompanyMap;
