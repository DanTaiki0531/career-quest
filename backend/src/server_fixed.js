const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

// データベース設定
const { testConnection, initializeDatabase, userQueries, questQueries, companyQueries } = require('./config/database');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// ユーザーを保存するメモリストレージ（PostgreSQLへの移行準備）
const users = [];

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Basic routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Career Quest API Server',
    version: '1.0.0',
    status: 'running'
  });
});

// API routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});

// データベース初期化（サーバー起動時に実行）
const initializeApp = async () => {
  const dbConnected = await testConnection();
  if (dbConnected) {
    await initializeDatabase();
  } else {
    console.log('⚠️ データベース接続に失敗しました。メモリモードで動作します。');
  }
};

// 認証関連のエンドポイント
// 登録エンドポイント
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, password } = req.body;
    
    // 入力検証
    if (!name || !password) {
      return res.status(400).json({ 
        success: false, 
        message: '全ての項目を入力してください' 
      });
    }

    // データベースでアカウント名の重複チェック
    try {
      const existingUser = await userQueries.findByName(name);
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          message: 'このアカウント名は既に使用されています' 
        });
      }

      // パスワードハッシュ化
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // データベースにユーザー作成
      const user = await userQueries.createUser(name, hashedPassword);

      // トークン生成
      const token = jwt.sign(
        { userId: user.id },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(201).json({
        success: true,
        message: '登録が完了しました',
        data: {
          token,
          user: {
            id: user.id,
            name: user.name,
            level: user.level,
            exp: user.exp
          }
        }
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      // フォールバック: メモリモード
      const existingUser = users.find(user => user.name === name);
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          message: 'このアカウント名は既に使用されています' 
        });
      }

      // パスワードハッシュ化
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = {
        id: Date.now(),
        name,
        password: hashedPassword,
        level: 1,
        exp: 0
      };

      // ユーザーを保存
      users.push(user);

      // トークン生成
      const token = jwt.sign(
        { userId: user.id },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(201).json({
        success: true,
        message: '登録が完了しました',
        data: {
          token,
          user: {
            id: user.id,
            name: user.name,
            level: user.level,
            exp: user.exp
          }
        }
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'サーバーエラーが発生しました' 
    });
  }
});

// ログインエンドポイント
app.post('/api/auth/login', async (req, res) => {
  try {
    const { name, password } = req.body;
    
    // 入力検証
    if (!name || !password) {
      return res.status(400).json({ 
        success: false, 
        message: '全ての項目を入力してください' 
      });
    }

    try {
      // データベースでユーザー検索
      const user = await userQueries.findByName(name);
      if (!user) {
        return res.status(401).json({ 
          success: false, 
          message: 'アカウント名またはパスワードが間違っています' 
        });
      }

      // パスワード確認
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      if (!isValidPassword) {
        return res.status(401).json({ 
          success: false, 
          message: 'アカウント名またはパスワードが間違っています' 
        });
      }

      // トークン生成
      const token = jwt.sign(
        { userId: user.id },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'ログインが完了しました',
        data: {
          token,
          user: {
            id: user.id,
            name: user.name,
            level: user.level,
            exp: user.exp
          }
        }
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      // フォールバック: メモリモード
      const user = users.find(u => u.name === name);
      if (!user) {
        return res.status(401).json({ 
          success: false, 
          message: 'アカウント名またはパスワードが間違っています' 
        });
      }

      // パスワード確認
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ 
          success: false, 
          message: 'アカウント名またはパスワードが間違っています' 
        });
      }

      // トークン生成
      const token = jwt.sign(
        { userId: user.id },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'ログインが完了しました',
        data: {
          token,
          user: {
            id: user.id,
            name: user.name,
            level: user.level,
            exp: user.exp
          }
        }
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'サーバーエラーが発生しました' 
    });
  }
});

// クエスト関連API
app.get('/api/quests', async (req, res) => {
  try {
    const userId = req.user?.id || 1; // 仮のユーザーID（認証ミドルウェア実装後に修正）
    
    try {
      // データベースからクエスト取得
      const quests = await questQueries.getUserQuests(userId);
      res.json({
        success: true,
        data: { quests }
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      // フォールバック: モックデータ
      res.json({
        success: true,
        data: {
          quests: [
            {
              id: '1',
              title: '履歴書を更新する',
              description: '最新の経験とスキルを反映した履歴書を作成する',
              quest_type: 'メイン',
              category: '書類作成',
              status: '未開始',
              difficulty: 2,
              exp_reward: 50,
              deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
              created_at: new Date()
            },
            {
              id: '2',
              title: 'IT企業を10社リサーチ',
              description: '興味のあるIT企業について詳しく調べる',
              quest_type: 'サブ',
              category: '企業研究',
              status: '進行中',
              difficulty: 3,
              exp_reward: 100,
              deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
              created_at: new Date()
            }
          ]
        }
      });
    }
  } catch (error) {
    console.error('Quest API error:', error);
    res.status(500).json({
      success: false,
      message: 'クエスト取得中にエラーが発生しました'
    });
  }
});

// クエスト作成API
app.post('/api/quests', async (req, res) => {
  try {
    const userId = req.user?.id || 1; // 仮のユーザーID
    const { title, description, questType, category, difficulty, expReward, deadline } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'クエストタイトルは必須です'
      });
    }

    try {
      const quest = await questQueries.createQuest({
        userId,
        title,
        description,
        questType: questType || 'メイン',
        category,
        difficulty: difficulty || 1,
        expReward: expReward || 0,
        deadline: deadline ? new Date(deadline) : null
      });

      res.status(201).json({
        success: true,
        message: 'クエストが作成されました',
        data: { quest }
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      res.status(500).json({
        success: false,
        message: 'クエスト作成中にエラーが発生しました'
      });
    }
  } catch (error) {
    console.error('Quest creation error:', error);
    res.status(500).json({
      success: false,
      message: 'サーバーエラーが発生しました'
    });
  }
});

// 企業関連API
app.get('/api/companies', async (req, res) => {
  try {
    const userId = req.user?.id || 1; // 仮のユーザーID
    
    try {
      // データベースから企業取得
      const companies = await companyQueries.getUserCompanies(userId);
      res.json({
        success: true,
        data: { companies }
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      // フォールバック: モックデータ
      res.json({
        success: true,
        data: {
          companies: [
            {
              id: '1',
              name: 'テックイノベーション株式会社',
              industry: 'IT・ソフトウェア',
              company_size: '中小企業',
              location: '東京都渋谷区',
              status: '興味あり',
              notes: '革新的なWebサービスを開発する会社。技術力重視の文化が魅力的。',
              application_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
              created_at: new Date()
            }
          ]
        }
      });
    }
  } catch (error) {
    console.error('Company API error:', error);
    res.status(500).json({
      success: false,
      message: '企業情報取得中にエラーが発生しました'
    });
  }
});

// 企業作成API
app.post('/api/companies', async (req, res) => {
  try {
    const userId = req.user?.id || 1; // 仮のユーザーID
    const { name, industry, companySize, location, status, notes } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        message: '企業名は必須です'
      });
    }

    try {
      const company = await companyQueries.createCompany({
        userId,
        name,
        industry,
        companySize,
        location,
        status: status || '興味あり',
        notes
      });

      res.status(201).json({
        success: true,
        message: '企業情報が作成されました',
        data: { company }
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      res.status(500).json({
        success: false,
        message: '企業情報作成中にエラーが発生しました'
      });
    }
  } catch (error) {
    console.error('Company creation error:', error);
    res.status(500).json({
      success: false,
      message: 'サーバーエラーが発生しました'
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  
  const status = error.status || 500;
  const message = error.message || 'Internal Server Error';
  
  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Start server with database initialization
const startServer = async () => {
  // データベース初期化
  await initializeApp();
  
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📍 API endpoints available at http://localhost:${PORT}/api`);
    console.log(`🏥 Health check available at http://localhost:${PORT}/health`);
  });
};

startServer();

module.exports = app;
