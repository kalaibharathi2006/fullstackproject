import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import './App.css';

function Vote() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [voteSuccess, setVoteSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchCandidates();
  }, [user, navigate]);

  const fetchCandidates = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/candidates');
      const data = await res.json();
      setCandidates(data);
    } catch (err) {
      console.error("Failed to fetch candidates", err);
    }
  };

  const handleVote = async () => {
    if (!selectedCandidate) return;

    try {
      const res = await fetch('http://localhost:5000/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voterId: user.id,
          candidateId: selectedCandidate
        })
      });

      const data = await res.json();

      if (data.success) {
        setVoteSuccess(true);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to submit vote");
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (voteSuccess) {
    return (
      <div className="vote-page">
        <div className="success-box">
          <div className="success-icon">✅</div>
          <h1>Vote Recorded!</h1>
          <p>Thank you for participating in the democratic process.</p>
          <button className="btn-outline" onClick={handleLogout}>← Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="vote-page">
      <div className="vote-container">

        <div className="vote-header">
          <div>
            <h1>Select Your Candidate</h1>
            <p className="voter-id">Voter: {user?.id} ({user?.name})</p>
          </div>
          <button className="btn-outline" onClick={handleLogout}>↪ Logout</button>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <div className="ballot-box">
          <h2>Candidates ({candidates.length})</h2>
          <p className="ballot-subtitle">Choose one candidate and confirm your vote</p>

          <div className="candidate-list">
            {candidates.map(candidate => (
              <div
                key={candidate.id}
                className={`candidate-card ${selectedCandidate === candidate.id ? 'selected' : ''}`}
                onClick={() => setSelectedCandidate(candidate.id)}
              >
                <span className="candidate-symbol">{candidate.symbol}</span>
                <div className="candidate-info">
                  <strong>{candidate.name}</strong>
                  <span>{candidate.party}</span>
                </div>
                {selectedCandidate === candidate.id && <span className="check-icon">✅</span>}
              </div>
            ))}
          </div>
        </div>

        <button
          className="btn-gold btn-full"
          disabled={!selectedCandidate}
          onClick={handleVote}
        >
          🗳 Confirm & Submit Vote
        </button>

      </div>
    </div>
  );
}

export default Vote;
