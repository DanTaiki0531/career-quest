# 🏰 Career Quest - 就活クエスト

## 📋 プロジェクト概要

**Career Quest (就活クエスト)** は、就職活動をRPGゲームのような楽しい体験に変える革新的なWebアプリケーションです。

### 🎯 主要機能
- **クエストシステム**: 就活タスクをクエストとして管理
- **レベルアップ**: 活動に応じてキャラクターが成長
- **企業マップ**: 興味のある企業を地図上で管理
- **スキルツリー**: 獲得したスキルを可視化
- **進捗トラッキング**: 就活の進捗をリアルタイムで確認

### 🛠️ 技術スタック
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Express.js + TypeScript + SQLite
- **Authentication**: JWT + bcrypt
- **State Management**: Zustand
- **Styling**: CSS Modules

## 🚀 クイックスタート

### 必要な環境
- Node.js v18以上
- npm v8以上
- ポート 3001, 5002 が利用可能

### 起動手順

1. **バックエンド起動**
```bash
cd backend
set PORT=5002
npx ts-node src/server-simple.ts
```

2. **フロントエンド起動**
```bash
cd frontend
npm run dev
```

3. **アクセス**
- アプリケーション: http://localhost:3001
- API: http://localhost:5002

### 初回セットアップ
```bash
# 依存関係インストール
cd backend && npm install
cd ../frontend && npm install

# データベースディレクトリ作成
mkdir backend/database
```

## 📚 ドキュメント

- [📊 最新システム状況レポート](./最新システム状況レポート.md) - 現在の状況とステータス
- [🔧 技術詳細ログ](./技術詳細ログ.md) - 実装詳細と修正履歴
- [⚡ クイックスタートガイド](./クイックスタートガイド.md) - 5分で起動する方法
- [📋 修正完了レポート](./修正完了レポート.md) - 過去の修正履歴

## 🎮 使用方法

### 新規ユーザー登録
1. アプリケーションにアクセス
2. 「新たな冒険者になりますか？登録はこちら」をクリック
3. 冒険者名とパスワードを入力
4. 「冒険者登録」ボタンをクリック

### ログイン
1. 冒険者名とパスワードを入力
2. 「冒険開始」ボタンをクリック
3. ダッシュボードに自動遷移

## 🔧 開発情報

### プロジェクト構造
```
career-quest/
├── frontend/          # React フロントエンド
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   └── App.tsx
│   └── package.json
├── backend/           # Express バックエンド
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server-simple.ts
│   └── package.json
└── docs/             # ドキュメント
```

### 開発状況
- ✅ **認証システム**: 完全実装
- ✅ **データベース**: SQLite 接続済み
- ✅ **TypeScript**: 全警告解決済み
- ✅ **UI/UX**: ログイン・登録画面完成
- 🚧 **ダッシュボード**: 基本実装
- 📋 **クエストシステム**: 設計完了

### API エンドポイント
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン
- `POST /api/auth/logout` - ログアウト
- `GET /health` - ヘルスチェック

## 🛠️ トラブルシューティング

### よくある問題

**ポート競合エラー**
```bash
# ポート確認
netstat -ano | findstr :5002
# プロセス終了
taskkill /PID [PID] /F
```

**データベース接続エラー**
```bash
# ディレクトリ作成
mkdir backend/database
```

**TypeScriptエラー**
```bash
# 型チェック
npx tsc --noEmit
```

## 🎯 今後の予定

### v1.0 リリース予定機能
- [ ] クエスト管理システム
- [ ] 企業情報管理
- [ ] プロフィールページ
- [ ] スキルツリー
- [ ] 進捗ダッシュボード

### v2.0 予定機能  
- [ ] ソーシャル機能
- [ ] モバイル対応
- [ ] 通知システム
- [ ] レポート機能

## 🤝 コントリビューション

1. このリポジトリをフォーク
2. 機能ブランチを作成 (`git checkout -b feature/AmazingFeature`)
3. 変更をコミット (`git commit -m 'Add some AmazingFeature'`)
4. ブランチにプッシュ (`git push origin feature/AmazingFeature`)
5. プルリクエストを作成

## 📄 ライセンス

このプロジェクトはMITライセンスの下で公開されています。

## 👤 作成者

**DanTaiki0531**
- GitHub: [@DanTaiki0531](https://github.com/DanTaiki0531)

## 🙏 謝辞

- React Team - 素晴らしいフレームワーク
- Express.js Team - 軽量で高性能なサーバーフレームワーク
- TypeScript Team - 型安全な開発環境

---

**🎉 Career Quest で就活を楽しい冒険に変えましょう！**