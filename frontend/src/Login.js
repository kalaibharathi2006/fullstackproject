import React, { useState } from "react";

function Login({ onLogin }) {
  const [voterId, setVoterId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voterId, password }),
      });
      const data = await res.json();

      if (res.ok) {
        onLogin(data.voterId);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Server not reachable");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🗳️ E-Voting Platform</h1>
        <p className="subtitle">Secure · Transparent · Democratic</p>
        <form onSubmit={handleSubmit}>
          <label>Voter ID</label>
          <input
            type="text"
            value={voterId}
            onChange={(e) => setVoterId(e.target.value)}
            placeholder="Enter your Voter ID"
            required
          />
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />
          {error && <p className="error">{error}</p>}
          <button type="submit">Login to Vote</button>
        </form>
        <p className="hint">Demo password: vote123</p>
      </div>
    </div>
  );
}

export default Login;
