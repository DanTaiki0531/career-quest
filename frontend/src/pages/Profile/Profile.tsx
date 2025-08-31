import { User } from 'lucide-react';
import React from 'react';

const Profile: React.FC = () => {
  return (
    <div className="profile">
      <h1 className="page-title">
        <User className="title-icon" />
        プロフィール
      </h1>
      <div className="fantasy-card">
        <p>プロフィールページは開発中です。</p>
      </div>
    </div>
  );
};

export default Profile;
