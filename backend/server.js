const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// In-memory data (replace with database for production)
let candidates = [
  { id: "1", name: "Candidate A", party: "Party 1", symbol: "🪷", votes: 0 },
  { id: "2", name: "Candidate B", party: "Party 2", symbol: "✋", votes: 0 },
  { id: "3", name: "Candidate C", party: "Party 3", symbol: "🧹", votes: 0 },
  { id: "4", name: "NOTA", party: "None of the Above", symbol: "❌", votes: 0 },
];

let votedUsers = [];

// Login route
app.post("/api/login", (req, res) => {
  const { voterId, password } = req.body;
  if (!voterId || !password) {
    return res.status(400).json({ error: "Voter ID and password required" });
  }
  // Simple check (replace with real auth)
  if (password === "vote123") {
    return res.json({ success: true, voterId });
  }
  return res.status(401).json({ error: "Invalid credentials" });
});

// Get candidates
app.get("/api/candidates", (req, res) => {
  res.json(candidates);
});

// Cast vote
app.post("/api/vote", (req, res) => {
  const { voterId, candidateId } = req.body;

  if (votedUsers.includes(voterId)) {
    return res.status(400).json({ error: "You have already voted" });
  }

  const candidate = candidates.find((c) => c.id === candidateId);
  if (!candidate) {
    return res.status(404).json({ error: "Candidate not found" });
  }

  candidate.votes += 1;
  votedUsers.push(voterId);
  res.json({ success: true, message: "Vote recorded successfully" });
});

// Get results
app.get("/api/results", (req, res) => {
  res.json(candidates);
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
// Admin endpoints
app.post('/api/admin/candidates', (req, res) => {
  const { name, party, symbol, color } = req.body;
  const newCandidate = { id: Date.now().toString(), name, party, symbol, color, votes: 0 };
  candidates.push(newCandidate);
  res.json({ success: true, candidates });
});

app.put('/api/admin/candidates/:id', (req, res) => {
  const { name, party, symbol, color } = req.body;
  candidates = candidates.map(c => c.id === req.params.id ? { ...c, name, party, symbol, color } : c);
  res.json({ success: true, candidates });
});

app.delete('/api/admin/candidates/:id', (req, res) => {
  candidates = candidates.filter(c => c.id !== req.params.id);
  res.json({ success: true, candidates });
});

app.post('/api/admin/reset', (req, res) => {
  candidates.forEach(c => c.votes = 0);
  votedUsers = [];
  res.json({ success: true });
});

app.get('/api/admin/stats', (req, res) => {
  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);
  res.json({ totalVotes, totalVoters: votedUsers.length, candidates });
});
