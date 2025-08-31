import { Building, Calendar, Clock, MapPin, Plus } from 'lucide-react';
import React, { useState } from 'react';
import './Schedule.css';

const Schedule: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [showEventForm, setShowEventForm] = useState(false);
  const [events] = useState([
    {
      id: 1,
      title: 'ABC株式会社 面接',
      type: 'interview',
      date: new Date(2025, 8, 15, 14, 0),
      location: '東京都港区',
      company: 'ABC株式会社',
      memo: '1次面接。履歴書持参。'
    },
    {
      id: 2,
      title: 'XYZ会社 ES締切',
      type: 'deadline',
      date: new Date(2025, 8, 18, 23, 59),
      company: 'XYZ会社',
      memo: 'エントリーシート提出期限'
    },
    {
      id: 3,
      title: '就活セミナー',
      type: 'event',
      date: new Date(2025, 8, 20, 13, 0),
      location: 'オンライン',
      memo: '業界研究セミナー'
    }
  ]);

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'interview':
        return '⚔️';
      case 'deadline':
        return '⏳';
      case 'event':
        return '📜';
      default:
        return '📅';
    }
  };

  const getEventTypeLabel = (type: string) => {
    switch (type) {
      case 'interview':
        return '面接';
      case 'deadline':
        return '締切';
      case 'event':
        return 'イベント';
      default:
        return 'その他';
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ja-JP', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = firstDay.getDay();

    const days = [];
    
    // 前月の日付
    for (let i = startDay - 1; i >= 0; i--) {
      const prevDate = new Date(year, month, -i);
      days.push({ date: prevDate, isCurrentMonth: false });
    }
    
    // 当月の日付
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDate = new Date(year, month, i);
      days.push({ date: currentDate, isCurrentMonth: true });
    }
    
    // 次月の日付（42日分埋める）
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const nextDate = new Date(year, month + 1, i);
      days.push({ date: nextDate, isCurrentMonth: false });
    }
    
    return days;
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  return (
    <div className="schedule">
      <div className="schedule-header">
        <h1 className="page-title">
          <Calendar className="title-icon" />
          旅の計画表
        </h1>
        <p className="page-subtitle">あなたの冒険スケジュールを管理しましょう</p>
      </div>

      <div className="schedule-controls">
        <div className="view-controls">
          <button
            className={`view-button ${view === 'month' ? 'active' : ''}`}
            onClick={() => setView('month')}
          >
            月表示
          </button>
          <button
            className={`view-button ${view === 'week' ? 'active' : ''}`}
            onClick={() => setView('week')}
          >
            週表示
          </button>
          <button
            className={`view-button ${view === 'day' ? 'active' : ''}`}
            onClick={() => setView('day')}
          >
            日表示
          </button>
        </div>

        <button
          className="fantasy-button add-event-btn"
          onClick={() => setShowEventForm(true)}
        >
          <Plus size={16} />
          予定を追加
        </button>
      </div>

      {view === 'month' && (
        <div className="calendar-container fantasy-card">
          <div className="calendar-header">
            <button
              className="nav-button"
              onClick={() => navigateMonth('prev')}
            >
              ‹
            </button>
            <h2 className="calendar-title">
              {currentDate.toLocaleDateString('ja-JP', {
                year: 'numeric',
                month: 'long'
              })}
            </h2>
            <button
              className="nav-button"
              onClick={() => navigateMonth('next')}
            >
              ›
            </button>
          </div>

          <div className="calendar-grid">
            <div className="calendar-weekdays">
              {['日', '月', '火', '水', '木', '金', '土'].map(day => (
                <div key={day} className="weekday">
                  {day}
                </div>
              ))}
            </div>

            <div className="calendar-days">
              {getDaysInMonth(currentDate).map((day, index) => {
                const dayEvents = getEventsForDate(day.date);
                const isToday = day.date.toDateString() === new Date().toDateString();
                
                return (
                  <div
                    key={index}
                    className={`calendar-day ${!day.isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`}
                  >
                    <div className="day-number">
                      {day.date.getDate()}
                    </div>
                    
                    {dayEvents.length > 0 && (
                      <div className="day-events">
                        {dayEvents.slice(0, 2).map(event => (
                          <div
                            key={event.id}
                            className={`event-item ${event.type}`}
                            title={`${event.title} - ${formatTime(new Date(event.date))}`}
                          >
                            <span className="event-icon">
                              {getEventIcon(event.type)}
                            </span>
                            <span className="event-title">
                              {event.title}
                            </span>
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="more-events">
                            +{dayEvents.length - 2} 件
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="upcoming-events fantasy-card">
        <h3 className="section-title">
          <Clock size={18} />
          近日の予定
        </h3>
        
        <div className="events-list">
          {events
            .filter(event => new Date(event.date) >= new Date())
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 5)
            .map(event => (
              <div key={event.id} className={`event-card ${event.type}`}>
                <div className="event-header">
                  <div className="event-type">
                    <span className="event-icon">{getEventIcon(event.type)}</span>
                    <span className="event-type-label">
                      {getEventTypeLabel(event.type)}
                    </span>
                  </div>
                  <div className="event-datetime">
                    <div className="event-date">
                      {formatDate(new Date(event.date))}
                    </div>
                    <div className="event-time">
                      {formatTime(new Date(event.date))}
                    </div>
                  </div>
                </div>
                
                <div className="event-content">
                  <h4 className="event-title">{event.title}</h4>
                  
                  <div className="event-details">
                    {event.company && (
                      <div className="event-detail">
                        <Building size={14} />
                        <span>{event.company}</span>
                      </div>
                    )}
                    
                    {event.location && (
                      <div className="event-detail">
                        <MapPin size={14} />
                        <span>{event.location}</span>
                      </div>
                    )}
                  </div>
                  
                  {event.memo && (
                    <div className="event-memo">
                      {event.memo}
                    </div>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>

      {showEventForm && (
        <div className="modal-overlay" onClick={() => setShowEventForm(false)}>
          <div className="modal-content fantasy-card" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">新しい予定を追加</h3>
            <p className="coming-soon">この機能は近日公開予定です。</p>
            <button
              className="fantasy-button"
              onClick={() => setShowEventForm(false)}
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;
