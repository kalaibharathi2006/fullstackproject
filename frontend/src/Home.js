import React from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <div className="home-overlay">
        <h1 className="home-title">🗳️ Online Voting System</h1>
        <p className="home-subtitle">Secure, Transparent & Democratic</p>

        <div className="portal-cards">
          <div className="portal-card" onClick={() => navigate('/login/voter')}>
            <span className="portal-icon">🗳️</span>
            <h2>Voter Portal</h2>
            <p>Cast your vote securely</p>
          </div>

          <div className="portal-card" onClick={() => navigate('/login/government')}>
            <span className="portal-icon">🏛️</span>
            <h2>Government Portal</h2>
            <p>View election results</p>
          </div>

          <div className="portal-card" onClick={() => navigate('/login/admin')}>
            <span className="portal-icon">⚙️</span>
            <h2>Admin Panel</h2>
            <p>Manage the election</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
