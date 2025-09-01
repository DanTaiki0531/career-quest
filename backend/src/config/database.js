const { Pool } = require('pg');

// データベース接続設定
const pool = new Pool({
  host: process.env.DB_HOST || 'database',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'career_quest',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// データベース接続テスト
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('🗄️ PostgreSQL データベースに正常に接続しました');
    
    // 基本的なクエリテスト
    const result = await client.query('SELECT NOW()');
    console.log('📅 データベース時刻:', result.rows[0].now);
    
    client.release();
    return true;
  } catch (error) {
    console.error('❌ データベース接続エラー:', error.message);
    return false;
  }
};

// データベース初期化
const initializeDatabase = async () => {
  try {
    const client = await pool.connect();
    
    // init.sqlファイルの内容を実行
    const fs = require('fs');
    const path = require('path');
    const initSqlPath = path.join(__dirname, '../database/init.sql');
    
    if (fs.existsSync(initSqlPath)) {
      const initSql = fs.readFileSync(initSqlPath, 'utf-8');
      await client.query(initSql);
      console.log('🚀 データベースの初期化が完了しました');
    } else {
      console.log('⚠️ init.sqlファイルが見つかりません');
    }
    
    client.release();
  } catch (error) {
    console.error('❌ データベース初期化エラー:', error.message);
  }
};

// ユーザー関連のクエリ関数
const userQueries = {
  // ユーザー作成
  createUser: async (name, passwordHash) => {
    const query = `
      INSERT INTO users (name, password_hash)
      VALUES ($1, $2)
      RETURNING id, name, level, exp, max_exp, created_at
    `;
    const result = await pool.query(query, [name, passwordHash]);
    return result.rows[0];
  },

  // ユーザー名で検索
  findByName: async (name) => {
    const query = 'SELECT * FROM users WHERE name = $1';
    const result = await pool.query(query, [name]);
    return result.rows[0];
  },

  // ユーザーID で検索
  findById: async (id) => {
    const query = 'SELECT id, name, level, exp, max_exp, avatar_data, titles, active_title FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // 経験値更新
  updateExp: async (userId, exp, level) => {
    const query = 'UPDATE users SET exp = $2, level = $3 WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [userId, exp, level]);
    return result.rows[0];
  }
};

// クエスト関連のクエリ関数
const questQueries = {
  // ユーザーのクエスト一覧取得
  getUserQuests: async (userId) => {
    const query = `
      SELECT * FROM quests 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  },

  // クエスト作成
  createQuest: async (questData) => {
    const { userId, title, description, questType, category, difficulty, expReward, deadline } = questData;
    const query = `
      INSERT INTO quests (user_id, title, description, quest_type, category, difficulty, exp_reward, deadline)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const result = await pool.query(query, [userId, title, description, questType, category, difficulty, expReward, deadline]);
    return result.rows[0];
  },

  // クエスト更新
  updateQuest: async (questId, updates) => {
    const setClause = Object.keys(updates).map((key, index) => `${key} = $${index + 2}`).join(', ');
    const query = `UPDATE quests SET ${setClause} WHERE id = $1 RETURNING *`;
    const values = [questId, ...Object.values(updates)];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // クエスト完了
  completeQuest: async (questId) => {
    const query = `
      UPDATE quests 
      SET status = '完了', completed_at = CURRENT_TIMESTAMP 
      WHERE id = $1 
      RETURNING *
    `;
    const result = await pool.query(query, [questId]);
    return result.rows[0];
  }
};

// 企業関連のクエリ関数
const companyQueries = {
  // ユーザーの企業一覧取得
  getUserCompanies: async (userId) => {
    const query = `
      SELECT * FROM companies 
      WHERE user_id = $1 
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  },

  // 企業作成
  createCompany: async (companyData) => {
    const { userId, name, industry, companySize, location, status, notes } = companyData;
    const query = `
      INSERT INTO companies (user_id, name, industry, company_size, location, status, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const result = await pool.query(query, [userId, name, industry, companySize, location, status, notes]);
    return result.rows[0];
  },

  // 企業更新
  updateCompany: async (companyId, updates) => {
    const setClause = Object.keys(updates).map((key, index) => `${key} = $${index + 2}`).join(', ');
    const query = `UPDATE companies SET ${setClause} WHERE id = $1 RETURNING *`;
    const values = [companyId, ...Object.values(updates)];
    const result = await pool.query(query, values);
    return result.rows[0];
  }
};

module.exports = {
  pool,
  testConnection,
  initializeDatabase,
  userQueries,
  questQueries,
  companyQueries
};
