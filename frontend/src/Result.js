import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import './App.css';

function Result() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [results, setResults] = useState(null);

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchResults = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/results');
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error("Failed to fetch results", err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!results) return <div className="vote-page"><div className="ballot-box">Loading Results...</div></div>;

  const { candidates, totalVotes, stats } = results;
  const leadingCandidate = [...candidates].sort((a, b) => b.votes - a.votes)[0];

  return (
    <div className="result-page">
      <div className="result-container">

        <div className="vote-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '2rem' }}>🏛️</span>
            <div>
              <h1>Election Results</h1>
              <p className="voter-id">Government View — Live Updates</p>
            </div>
          </div>
          <button className="btn-outline" onClick={handleLogout}>↪ Logout</button>
        </div>

        {/* Stats Row */}
        <div className="stats-row">
          <div className="stat-card">
            <h3>Total Votes</h3>
            <div className="stat-number">{stats.votesCast}</div>
          </div>
          <div className="stat-card">
            <h3>Candidates</h3>
            <div className="stat-number">{candidates.length}</div>
          </div>
          <div className="stat-card">
            <h3>Leading</h3>
            <div className="stat-number" style={{ fontSize: '1.2rem' }}>
              {leadingCandidate && leadingCandidate.votes > 0 ? leadingCandidate.name : "—"}
            </div>
          </div>
        </div>

        {/* Visualization Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>

          {/* Bar Chart Section */}
          <div className="chart-box" style={{ flex: 2, minWidth: '300px' }}>
            <h2>Vote Distribution</h2>
            <div className="bar-chart">
              {candidates.map(candidate => {
                const percentage = totalVotes === 0 ? 0 : (candidate.votes / totalVotes) * 100;
                return (
                  <div key={candidate.id} className="bar-row">
                    <div className="bar-label">{candidate.symbol} {candidate.name}</div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${percentage}%` }}></div>
                    </div>
                    <div className="bar-count">{candidate.votes}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Simple Pie/stats visualization could go here, for now using Table */}
          <div className="chart-box" style={{ flex: 3, minWidth: '300px' }}>
            <h2>Detailed Results</h2>
            <table className="result-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Candidate</th>
                  <th>Party</th>
                  <th>Votes</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {[...candidates].sort((a, b) => b.votes - a.votes).map((candidate, index) => (
                  <tr key={candidate.id}>
                    <td>#{index + 1}</td>
                    <td>{candidate.symbol} {candidate.name}</td>
                    <td>{candidate.party}</td>
                    <td><strong>{candidate.votes}</strong></td>
                    <td>
                      {totalVotes === 0 ? "0.0%" : ((candidate.votes / totalVotes) * 100).toFixed(1) + "%"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Result;
