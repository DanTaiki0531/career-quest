import { BookOpen } from 'lucide-react';
import React from 'react';

const SkillBook: React.FC = () => {
  return (
    <div className="skill-book">
      <h1 className="page-title">
        <BookOpen className="title-icon" />
        冒険者の酒場
      </h1>
      <div className="fantasy-card">
        <p>スキルブック・成長管理ページは開発中です。</p>
      </div>
    </div>
  );
};

export default SkillBook;
