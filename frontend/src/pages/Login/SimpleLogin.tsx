import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';

const SimpleLogin: React.FC = () => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const { login, register } = useAuthStore();

  const handleLogin = async () => {
    console.log('Attempting login...', { name, password });
    const success = await login(name, password);
    console.log('Login result:', success);
  };

  const handleRegister = async () => {
    console.log('Attempting register...', { name, password });
    const success = await register(name, password);
    console.log('Register result:', success);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '50px auto' }}>
      <h1>Career Quest Login</h1>
      <div style={{ marginBottom: '10px' }}>
        <input
          type="text"
          placeholder="Username"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
        />
      </div>
      <div style={{ marginBottom: '10px' }}>
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: '100%', padding: '10px' }}
        />
      </div>
      <div style={{ marginBottom: '10px' }}>
        <button onClick={handleLogin} style={{ marginRight: '10px', padding: '10px 20px' }}>
          Login
        </button>
        <button onClick={handleRegister} style={{ padding: '10px 20px' }}>
          Register
        </button>
      </div>
    </div>
  );
};

export default SimpleLogin;
