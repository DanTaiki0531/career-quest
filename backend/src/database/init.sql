-- Create Users table
CREATE TABLE IF NOT EXISTS Users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  level INTEGER DEFAULT 1,
  exp INTEGER DEFAULT 0,
  max_exp INTEGER DEFAULT 100,
  avatar_data TEXT DEFAULT '{"hair": "style1", "outfit": "casual", "accessory": "none"}',
  active_title VARCHAR(50) DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create Quests table
CREATE TABLE IF NOT EXISTS Quests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT DEFAULT '',
  type VARCHAR(20) NOT NULL CHECK (type IN ('メイン', 'サブ', 'デイリー')),
  category VARCHAR(20) NOT NULL CHECK (category IN ('書類作成', '企業研究', '面接練習', '説明会', 'その他')),
  status VARCHAR(20) DEFAULT '未開始' CHECK (status IN ('未開始', '進行中', '完了', 'キャンセル')),
  difficulty INTEGER DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 5),
  exp_reward INTEGER DEFAULT 10,
  deadline DATETIME,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- Create Companies table
CREATE TABLE IF NOT EXISTS Companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name VARCHAR(100) NOT NULL,
  industry VARCHAR(50) DEFAULT '',
  size VARCHAR(20) DEFAULT 'その他' CHECK (size IN ('スタートアップ', '中小企業', '大企業', 'その他')),
  location VARCHAR(100) DEFAULT '',
  website VARCHAR(255) DEFAULT '',
  status VARCHAR(20) NOT NULL CHECK (status IN ('興味あり', '応募予定', '応募済み', '面接予定', '最終面接', '内定', '不合格', '辞退')),
  notes TEXT DEFAULT '',
  application_date DATE,
  last_contact DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_quests_user_id ON Quests(user_id);
CREATE INDEX IF NOT EXISTS idx_quests_status ON Quests(status);
CREATE INDEX IF NOT EXISTS idx_quests_deadline ON Quests(deadline);
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON Companies(user_id);
CREATE INDEX IF NOT EXISTS idx_companies_status ON Companies(status);
CREATE INDEX IF NOT EXISTS idx_users_email ON Users(email);

-- Insert default admin user (password: admin123)
INSERT OR IGNORE INTO Users (id, name, email, password_hash, level, exp, max_exp)
VALUES (1, 'Admin User', 'admin@career-quest.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeJNb0j1R7HVfQp2a', 5, 450, 500);

-- Insert sample quests
INSERT OR IGNORE INTO Quests (id, user_id, title, description, type, category, status, difficulty, exp_reward, deadline)
VALUES 
(1, 1, '履歴書を更新する', '最新の経験とスキルを反映した履歴書を作成する', 'メイン', '書類作成', '未開始', 2, 50, datetime('now', '+7 days')),
(2, 1, 'IT企業を10社リサーチ', '興味のあるIT企業について詳しく調べる', 'サブ', '企業研究', '進行中', 3, 100, datetime('now', '+14 days')),
(3, 1, '面接の練習をする', '想定質問に対する回答を準備し、練習する', 'デイリー', '面接練習', '完了', 2, 30, datetime('now', '+1 day'));

-- Insert sample companies
INSERT OR IGNORE INTO Companies (id, user_id, name, industry, size, location, status, notes, application_date)
VALUES 
(1, 1, 'テックイノベーション株式会社', 'IT・ソフトウェア', '中小企業', '東京都渋谷区', '興味あり', '革新的なWebサービスを開発する会社。技術力重視の文化が魅力的。', date('now', '+5 days')),
(2, 1, 'グローバルシステムズ', 'IT・コンサルティング', '大企業', '東京都千代田区', '応募済み', '大手企業向けのシステム開発。安定性と成長性を兼ね備えている。', date('now', '-3 days')),
(3, 1, 'スタートアップラボ', 'AI・機械学習', 'スタートアップ', '東京都港区', '面接予定', '次世代AIプロダクトを開発中。急成長中で挑戦的な環境。', date('now', '-1 day'));
