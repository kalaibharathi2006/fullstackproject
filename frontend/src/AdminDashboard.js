import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import './App.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [candidates, setCandidates] = useState([]);

  // Form State
  const [name, setName] = useState('');
  const [party, setParty] = useState('');
  const [symbol, setSymbol] = useState('');

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/candidates');
      const data = await res.json();
      setCandidates(data);
    } catch (err) {
      console.error("Failed to fetch candidates", err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const addCandidate = async () => {
    if (name && party && symbol) {
      const newCandidate = { name, party, symbol };

      try {
        const res = await fetch('http://localhost:5000/api/candidates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCandidate)
        });
        const data = await res.json();
        if (data.success) {
          setCandidates([...candidates, data.candidate]);
          setName('');
          setParty('');
          setSymbol('');
        }
      } catch (err) {
        console.error("Failed to add candidate", err);
      }
    }
  };

  const removeCandidate = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/candidates/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setCandidates(candidates.filter(c => c.id !== id));
      }
    } catch (err) {
      console.error("Failed to remove candidate", err);
    }
  };

  const resetElection = async () => {
    if (window.confirm("Are you sure you want to reset the election? All votes will be cleared.")) {
      try {
        await fetch('http://localhost:5000/api/reset', { method: 'POST' });
        alert("Election reset successfully!");
        fetchCandidates(); // Refresh to see zero votes if displayed
      } catch (err) {
        console.error("Failed to reset election", err);
      }
    }
  };

  return (
    <div className="admin-page">
      <div className="result-container">

        <div className="vote-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '2rem' }}>⚙️</span>
            <div>
              <h1>Admin Panel</h1>
              <p className="voter-id">Manage Election Candidates & Settings</p>
            </div>
          </div>
          <button className="btn-outline" onClick={handleLogout}>↪ Logout</button>
        </div>

        {/* Add Candidate Section */}
        <div className="chart-box">
          <h2>Add New Candidate</h2>
          <div className="add-form">
            <input placeholder="Candidate Name" value={name} onChange={e => setName(e.target.value)} />
            <input placeholder="Party Name" value={party} onChange={e => setParty(e.target.value)} />
            <input placeholder="Symbol (e.g. 🍎)" value={symbol} onChange={e => setSymbol(e.target.value)} />
            <button className="btn-gold" onClick={addCandidate}>+ Add Candidate</button>
          </div>
        </div>

        {/* Candidate List */}
        <div className="ballot-box">
          <h2>Candidates ({candidates.length})</h2>
          <p className="ballot-subtitle">Current list of approved candidates</p>

          <div className="candidate-list">
            {candidates.map(candidate => (
              <div key={candidate.id} className="candidate-card" style={{ cursor: 'default' }}>
                <span className="candidate-symbol">{candidate.symbol}</span>
                <div className="candidate-info">
                  <strong>{candidate.name}</strong>
                  <span>{candidate.party}</span>
                </div>
                <button className="btn-danger btn-small" onClick={() => removeCandidate(candidate.id)}>
                  🗑 Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Reset Election */}
        <button className="btn-danger btn-full" onClick={resetElection}>
          🔄 Reset Election — Clear All Votes
        </button>

      </div>
    </div>
  );
}

export default AdminDashboard;
