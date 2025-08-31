const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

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

// API routes (simplified for now)
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});

// Mock authentication routes
// ユーザーを保存するメモリストレージ
const users = [];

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

    // アカウント名の重複チェック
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
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'サーバーエラーが発生しました' 
    });
  }
});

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

    // ユーザー検索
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
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'サーバーエラーが発生しました' 
    });
  }
});

// Mock quest routes
app.get('/api/quests', (req, res) => {
  res.json({
    quests: [
      {
        id: '1',
        title: '履歴書を更新する',
        description: '最新の経験とスキルを反映した履歴書を作成する',
        type: 'メイン',
        category: '書類作成',
        status: '未開始',
        difficulty: 2,
        expReward: 50,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date()
      },
      {
        id: '2',
        title: 'IT企業を10社リサーチ',
        description: '興味のあるIT企業について詳しく調べる',
        type: 'サブ',
        category: '企業研究',
        status: '進行中',
        difficulty: 3,
        expReward: 100,
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        createdAt: new Date()
      }
    ]
  });
});

// Mock company routes
app.get('/api/companies', (req, res) => {
  res.json({
    companies: [
      {
        id: '1',
        name: 'テックイノベーション株式会社',
        industry: 'IT・ソフトウェア',
        size: '中小企業',
        location: '東京都渋谷区',
        status: '興味あり',
        notes: '革新的なWebサービスを開発する会社。技術力重視の文化が魅力的。',
        applicationDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date()
      }
    ]
  });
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

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📍 API endpoints available at http://localhost:${PORT}/api`);
  console.log(`🏥 Health check available at http://localhost:${PORT}/health`);
});

module.exports = app;
