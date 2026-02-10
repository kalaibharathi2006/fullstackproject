import React, { useState, useEffect } from "react";

function Vote({ voterId, onVoted, onLogout }) {
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/candidates")
      .then((res) => res.json())
      .then((data) => setCandidates(data))
      .catch(() => setMessage("Failed to load candidates"));
  }, []);

  const handleVote = async () => {
    if (!selected) {
      setMessage("Please select a candidate");
      return;
    }

    const confirm = window.confirm(
      `Are you sure you want to vote for ${candidates.find((c) => c.id === selected)?.name}?`
    );
    if (!confirm) return;

    try {
      const res = await fetch("http://localhost:5000/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voterId, candidateId: selected }),
      });
      const data = await res.json();

      if (res.ok) {
        alert("Vote recorded successfully!");
        onVoted();
      } else {
        setMessage(data.error);
      }
    } catch (err) {
      setMessage("Server error");
    }
  };

  return (
    <div className="vote-container">
      <div className="vote-header">
        <h2>🗳️ Cast Your Vote</h2>
        <div>
          <span>ID: {voterId}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </div>
      <p>Select one candidate and submit your vote.</p>

      <div className="candidates-list">
        {candidates.map((c) => (
          <div
            key={c.id}
            className={`candidate-card ${selected === c.id ? "selected" : ""}`}
            onClick={() => setSelected(c.id)}
          >
            <span className="symbol">{c.symbol}</span>
            <div>
              <strong>{c.name}</strong>
              <p>{c.party}</p>
            </div>
            {selected === c.id && <span className="check">✔</span>}
          </div>
        ))}
      </div>

      {message && <p className="error">{message}</p>}
      <button onClick={handleVote} disabled={!selected} className="submit-btn">
        Submit Vote
      </button>
    </div>
  );
}

export default Vote;
