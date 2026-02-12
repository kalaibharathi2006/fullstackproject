import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import './App.css';

function Login() {
  const { role } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [voterId, setVoterId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voterId, password, role })
      });

      const data = await response.json();

      if (data.success) {
        login(data.user);
        if (role === 'admin') navigate('/admin');
        else if (role === 'government') navigate('/results');
        else navigate('/vote');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to connect to server");
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <a href="/" className="back-link">← Back to Home</a>

        {/* Dynamic Title based on Role */}
        <h1>
          {role === 'admin' && '⚙️ Admin Panel'}
          {role === 'government' && '🏛️ Government Portal'}
          {role === 'voter' && '🗳️ Voter Login'}
        </h1>
        <p className="login-subtitle">Enter your credentials to continue</p>

        {error && <div className="error-msg">{error}</div>}

        <label>User ID</label>
        <input
          type="text"
          placeholder="Enter your ID"
          value={voterId}
          onChange={(e) => setVoterId(e.target.value)}
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="btn-gold" onClick={handleLogin}>
          Sign In
        </button>
      </div>
    </div>
  );
}

export default Login;
