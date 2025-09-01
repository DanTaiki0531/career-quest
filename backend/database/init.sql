-- 就活クエスト データベース初期化スクリプト
-- PostgreSQL用

-- データベース作成（既存の場合はスキップ）
-- CREATE DATABASE career_quest;

-- ユーザーテーブル
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    level INTEGER DEFAULT 1,
    exp INTEGER DEFAULT 0,
    max_exp INTEGER DEFAULT 100,
    avatar_data JSONB DEFAULT '{}',
    titles JSONB DEFAULT '[]',
    active_title VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- クエストテーブル
CREATE TABLE IF NOT EXISTS quests (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    quest_type VARCHAR(50) DEFAULT 'メイン', -- メイン, サブ, デイリー
    category VARCHAR(50), -- 書類作成, 企業研究, 面接準備, etc
    status VARCHAR(20) DEFAULT '未開始', -- 未開始, 進行中, 完了, 失敗
    difficulty INTEGER DEFAULT 1, -- 1-5
    exp_reward INTEGER DEFAULT 0,
    deadline TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 企業テーブル
CREATE TABLE IF NOT EXISTS companies (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    industry VARCHAR(100),
    company_size VARCHAR(50), -- 大企業, 中小企業, スタートアップ
    location VARCHAR(200),
    status VARCHAR(50) DEFAULT '興味あり', -- 興味あり, 応募検討, 応募済み, 面接済み, 内定, 不採用
    notes TEXT,
    application_date TIMESTAMP WITH TIME ZONE,
    interview_date TIMESTAMP WITH TIME ZONE,
    result_date TIMESTAMP WITH TIME ZONE,
    website_url VARCHAR(500),
    contact_info JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- スケジュールテーブル
CREATE TABLE IF NOT EXISTS schedules (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_type VARCHAR(50), -- 面接, 説明会, 締切, その他
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    quest_id INTEGER REFERENCES quests(id) ON DELETE SET NULL,
    location VARCHAR(200),
    is_completed BOOLEAN DEFAULT FALSE,
    reminder_minutes INTEGER DEFAULT 60,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- スキルテーブル
CREATE TABLE IF NOT EXISTS skills (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50), -- 技術スキル, ソフトスキル, 資格, 言語
    level INTEGER DEFAULT 1, -- 1-5
    description TEXT,
    acquired_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- アチーブメント（実績）テーブル
CREATE TABLE IF NOT EXISTS achievements (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    points INTEGER DEFAULT 0,
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    icon VARCHAR(100),
    rarity VARCHAR(20) DEFAULT 'コモン' -- コモン, レア, エピック, レジェンダリー
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_users_name ON users(name);
CREATE INDEX IF NOT EXISTS idx_quests_user_id ON quests(user_id);
CREATE INDEX IF NOT EXISTS idx_quests_status ON quests(status);
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON companies(user_id);
CREATE INDEX IF NOT EXISTS idx_schedules_user_id ON schedules(user_id);
CREATE INDEX IF NOT EXISTS idx_schedules_start_time ON schedules(start_time);
CREATE INDEX IF NOT EXISTS idx_skills_user_id ON skills(user_id);
CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON achievements(user_id);

-- 初期データ挿入（テスト用）
INSERT INTO users (name, password_hash, level, exp) VALUES 
('テストユーザー', '$2b$10$dummy.hash.for.testing', 3, 250)
ON CONFLICT (name) DO NOTHING;

-- サンプルクエストデータ
INSERT INTO quests (user_id, title, description, quest_type, category, difficulty, exp_reward, deadline) VALUES 
(1, '履歴書を更新する', '最新の経験とスキルを反映した履歴書を作成する', 'メイン', '書類作成', 2, 50, CURRENT_TIMESTAMP + INTERVAL '7 days'),
(1, 'IT企業を10社リサーチ', '興味のあるIT企業について詳しく調べる', 'サブ', '企業研究', 3, 100, CURRENT_TIMESTAMP + INTERVAL '14 days'),
(1, '模擬面接の練習', '基本的な面接質問への回答を準備する', 'メイン', '面接準備', 3, 80, CURRENT_TIMESTAMP + INTERVAL '10 days')
ON CONFLICT DO NOTHING;

-- サンプル企業データ
INSERT INTO companies (user_id, name, industry, company_size, location, status, notes) VALUES 
(1, 'テックイノベーション株式会社', 'IT・ソフトウェア', '中小企業', '東京都渋谷区', '興味あり', '革新的なWebサービスを開発する会社。技術力重視の文化が魅力的。'),
(1, 'グローバルシステムズ', 'IT・コンサルティング', '大企業', '東京都千代田区', '応募検討', '大規模システム開発に特化。研修制度が充実している。')
ON CONFLICT DO NOTHING;

-- トリガー関数（updated_at自動更新）
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- トリガー設定
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_quests_updated_at ON quests;
CREATE TRIGGER update_quests_updated_at BEFORE UPDATE ON quests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_companies_updated_at ON companies;
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_schedules_updated_at ON schedules;
CREATE TRIGGER update_schedules_updated_at BEFORE UPDATE ON schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_skills_updated_at ON skills;
CREATE TRIGGER update_skills_updated_at BEFORE UPDATE ON skills FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
