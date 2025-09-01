import { Crown, Lock, Sparkles, User } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../store/authStore';
import './Login.css';

const Login: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login, register } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let success = false;
      
      if (isRegister) {
        success = await register(formData.name, formData.password);
        if (success) {
          toast.success('冒険者登録が完了しました！新たな冒険の始まりです！');
          navigate('/dashboard');
        } else {
          toast.error('登録に失敗しました。別のアカウント名をお試しください。');
        }
      } else {
        success = await login(formData.name, formData.password);
        if (success) {
          toast.success('冒険の扉が開かれました！お帰りなさい、冒険者よ！');
          navigate('/dashboard');
        } else {
          toast.error('アカウント名またはパスワードが間違っています。');
        }
      }
    } catch (error) {
      toast.error('予期しないエラーが発生しました。');
    } finally {
      setLoading(false);
    }
  };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: typeof formData) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="magic-particles">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="particle" style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }} />
          ))}
        </div>
      </div>

      <div className="login-card fantasy-card">
        <div className="login-header">
          <Crown className="crown-icon" size={48} />
          <h1 className="login-title">就活クエスト</h1>
          <p className="login-subtitle">
            あなたの就職活動を壮大な冒険に変える
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <User className="input-icon" size={20} />
            <input
              type="text"
              name="name"
              placeholder="冒険者名"
              value={formData.name}
              onChange={handleInputChange}
              className="fantasy-input"
              required
            />
          </div>

          <div className="input-group">
            <Lock className="input-icon" size={20} />
            <input
              type="password"
              name="password"
              placeholder="パスワード"
              value={formData.password}
              onChange={handleInputChange}
              className="fantasy-input"
              required
            />
          </div>

          <button
            type="submit"
            className="fantasy-button login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <Sparkles className="spinning" size={20} />
                魔法を詠唱中...
              </>
            ) : (
              <>
                <Crown size={20} />
                {isRegister ? '冒険者登録' : '冒険開始'}
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <button
            type="button"
            className="toggle-button"
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister
              ? '既に冒険者ですか？ログインはこちら'
              : '新たな冒険者になりますか？登録はこちら'
            }
          </button>
        </div>

        <div className="feature-preview">
          <h3>冒険の特色</h3>
          <ul>
            <li>� RPG風の就活管理</li>
            <li>⚔️ クエスト形式のタスク管理</li>
            <li>🏰 企業を城として可視化</li>
            <li>📊 経験値とレベルシステム</li>
            <li>� カスタマイズ可能なアバター</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
