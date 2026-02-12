const express = require('express');
const cors = require('cors');
const { readDB, writeDB } = require('./utils/db');

const app = express();
app.use(express.json());
app.use(cors());

// --- AUTHENTICATION ---
app.post("/api/auth/login", (req, res) => {
  const { voterId, password, role } = req.body;
  const db = readDB();

  // For voters: Allow any ID with password "vote123" and auto-create if not exists
  if (role === 'voter') {
    if (password !== 'vote123') {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    let user = db.users.find(u => u.id === voterId);

    // Auto-create voter if doesn't exist
    if (!user) {
      user = {
        id: voterId,
        password: 'vote123',
        role: 'voter',
        name: `Voter ${voterId}`,
        hasVoted: false
      };
      db.users.push(user);
      writeDB(db);
    }

    return res.json({ success: true, user: { id: user.id, role: user.role, name: user.name, hasVoted: user.hasVoted } });
  }

  // For admin and government: Use existing authentication
  const user = db.users.find(u => u.id === voterId && u.password === password);

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  if (role && user.role !== role) {
    return res.status(403).json({ error: "Unauthorized role access" });
  }

  res.json({ success: true, user: { id: user.id, role: user.role, name: user.name, hasVoted: user.hasVoted } });
});

// --- CANDIDATES ---
app.get("/api/candidates", (req, res) => {
  const db = readDB();
  res.json(db.candidates);
});

app.post("/api/candidates", (req, res) => {
  const { name, party, symbol } = req.body;
  if (!name || !party || !symbol) return res.status(400).json({ error: "All fields required" });

  const db = readDB();
  const newCandidate = {
    id: Date.now(),
    name,
    party,
    symbol,
    votes: 0
  };
  db.candidates.push(newCandidate);
  writeDB(db);
  res.json({ success: true, candidate: newCandidate });
});

app.delete("/api/candidates/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.candidates = db.candidates.filter(c => c.id != id);
  writeDB(db);
  res.json({ success: true });
});

// --- VOTING ---
app.post("/api/vote", (req, res) => {
  const { voterId, candidateId } = req.body;
  const db = readDB();

  const userIndex = db.users.findIndex(u => u.id === voterId);
  if (userIndex === -1) return res.status(404).json({ error: "User not found" });

  if (db.users[userIndex].hasVoted) {
    return res.status(400).json({ error: "You have already voted!" });
  }

  const candidate = db.candidates.find(c => c.id == candidateId);
  if (!candidate) return res.status(404).json({ error: "Candidate not found" });

  // Record vote
  candidate.votes += 1;
  db.users[userIndex].hasVoted = true;

  writeDB(db);
  res.json({ success: true });
});

// --- RESULTS & SETTINGS ---
app.get("/api/results", (req, res) => {
  const db = readDB();
  const totalVotes = db.candidates.reduce((sum, c) => sum + c.votes, 0);
  res.json({
    candidates: db.candidates,
    totalVotes,
    stats: {
      totalVoters: db.users.filter(u => u.role === 'voter').length,
      votesCast: totalVotes
    }
  });
});

app.post("/api/reset", (req, res) => {
  const db = readDB();
  db.candidates.forEach(c => c.votes = 0);
  db.users.forEach(u => u.hasVoted = false);
  writeDB(db);
  res.json({ success: true, message: "Election reset successfully" });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
