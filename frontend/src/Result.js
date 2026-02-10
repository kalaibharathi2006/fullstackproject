import React, { useState, useEffect } from "react";

function Result({ onBack }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/results")
      .then((res) => res.json())
      .then((data) => setResults(data.sort((a, b) => b.votes - a.votes)));
  }, []);

  const totalVotes = results.reduce((sum, c) => sum + c.votes, 0);

  return (
    <div className="result-container">
      <h2>📊 Election Results</h2>
      <p>Total Votes: <strong>{totalVotes}</strong></p>

      <div className="results-list">
        {results.map((c, i) => {
          const percent = totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : 0;
          return (
            <div key={c.id} className="result-card">
              <div className="result-info">
                <span className="symbol">{c.symbol}</span>
                <div>
                  <strong>{c.name} {i === 0 && totalVotes > 0 && "🏆"}</strong>
                  <p>{c.party}</p>
                </div>
              </div>
              <div className="result-bar">
                <div className="bar-fill" style={{ width: `${percent}%` }}></div>
              </div>
              <span>{c.votes} votes ({percent}%)</span>
            </div>
          );
        })}
      </div>

      <button onClick={onBack} className="back-btn">Back to Login</button>
    </div>
  );
}

export default Result;
