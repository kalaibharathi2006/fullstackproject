// ============================================
// VOTING SYSTEM BACKEND API
// ============================================
// This server handles:
// 1. User authentication (login/signup)
// 2. Candidate management (add/delete)
// 3. Vote recording and storage
// 4. Results calculation
// 5. Election reset functionality
// All data is stored in MongoDB (not JSON files)

const express = require('express');
const cors = require('cors');
const { connect, getCollection } = require('./utils/mongo');

// Initialize Express app
const app = express();
app.use(express.json());              // Parse JSON request bodies
app.use(cors());                       // Enable cross-origin requests (frontend can connect)

// Database collections (initialized after MongoDB connects)
let users;
let candidates;
let settings;

// Helper function to normalize candidate IDs (handle both numbers and strings)
const normalizeId = (value) => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? value : parsed;
};

// Helper function to hide password from API responses
const getUserSafe = (user) => ({
  id: user.id,
  role: user.role,
  name: user.name,
  hasVoted: user.hasVoted
});

// ============================================
// AUTHENTICATION ENDPOINT
// ============================================
// POST /api/auth/login
// Handles voter, admin, and government login
// Auto-creates voters on first login

app.post('/api/auth/login', async (req, res) => {
  try {
    const { voterId, password, role } = req.body;
    if (!voterId || !password) {
      return res.status(400).json({ error: 'voterId and password are required' });
    }

    // Voter login: special case - auto-create if not exists
    if (role === 'voter') {
      if (password !== 'vote123') {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Search for existing voter in MongoDB
      let user = await users.findOne({ id: voterId });
      if (!user) {
        // Create new voter on first login
        user = {
          id: voterId,
          password: 'vote123',
          role: 'voter',
          name: `Voter ${voterId}`,
          hasVoted: false  // Track if they've voted
        };
        await users.insertOne(user);  // Save to MongoDB
      }

      return res.json({ success: true, user: getUserSafe(user) });
    }

    // Admin/Government login: must exist in database
    const user = await users.findOne({ id: voterId, password });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (role && user.role !== role) {
      return res.status(403).json({ error: 'Unauthorized role access' });
    }

    res.json({ success: true, user: getUserSafe(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to authenticate' });
  }
});

// ============================================
// CANDIDATES ENDPOINTS
// ============================================

// GET /api/candidates
// Returns all candidates and their vote counts
app.get('/api/candidates', async (req, res) => {
  try {
    const list = await candidates.find().toArray();  // Fetch from MongoDB
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to load candidates' });
  }
});

// POST /api/candidates
// Add a new candidate (Admin only)
// Requires: name, party, symbol
app.post('/api/candidates', async (req, res) => {
  try {
    const { name, party, symbol } = req.body;
    if (!name || !party || !symbol) {
      return res.status(400).json({ error: 'All fields required' });
    }

    const newCandidate = {
      id: Date.now(),  // Use timestamp as unique ID
      name,
      party,
      symbol,
      votes: 0         // Start with 0 votes
    };

    await candidates.insertOne(newCandidate);  // Save to MongoDB
    res.json({ success: true, candidate: newCandidate });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to create candidate' });
  }
});

// DELETE /api/candidates/:id
// Remove a candidate (Admin only)
app.delete('/api/candidates/:id', async (req, res) => {
  try {
    const id = normalizeId(req.params.id);
    await candidates.deleteOne({ id });  // Delete from MongoDB
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to delete candidate' });
  }
});

// ============================================
// VOTING ENDPOINT
// ============================================
// POST /api/vote
// Records a vote from a user to a candidate
// Prevents duplicate votes

app.post('/api/vote', async (req, res) => {
  try {
    const { voterId, candidateId } = req.body;
    if (!voterId || candidateId === undefined) {
      return res.status(400).json({ error: 'voterId and candidateId are required' });
    }

    // Check if voter exists
    const user = await users.findOne({ id: voterId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if voter has already voted (prevent duplicates)
    if (user.hasVoted) {
      return res.status(400).json({ error: 'You have already voted!' });
    }

    // Check if candidate exists
    const id = normalizeId(candidateId);
    const candidate = await candidates.findOne({ id });
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Update database (both collections simultaneously)
    await Promise.all([
      candidates.updateOne({ id }, { $inc: { votes: 1 } }),        // Increase vote count
      users.updateOne({ id: voterId }, { $set: { hasVoted: true } })  // Mark user as voted
    ]);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to cast vote' });
  }
});

// ============================================
// RESULTS ENDPOINT
// ============================================
// GET /api/results
// Returns all candidates with vote counts and statistics

app.get('/api/results', async (req, res) => {
  try {
    const candidateList = await candidates.find().toArray();
    const totalVotes = candidateList.reduce((sum, c) => sum + (c.votes || 0), 0);
    const totalVoters = await users.countDocuments({ role: 'voter' });

    res.json({
      candidates: candidateList,
      totalVotes,
      stats: {
        totalVoters,  // Total registered voters
        votesCast: totalVotes  // Total votes cast
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to load results' });
  }
});

// ============================================
// RESET ENDPOINT
// ============================================
// POST /api/reset
// Clears all votes and marks users as not voted
// Used for election reset (Admin only)

app.post('/api/reset', async (req, res) => {
  try {
    // Reset vote counts for all candidates
    await candidates.updateMany({}, { $set: { votes: 0 } });
    // Mark all voters as not voted
    await users.updateMany({ role: 'voter' }, { $set: { hasVoted: false } });
    
    res.json({ success: true, message: 'Election reset successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to reset election' });
  }
});

// ============================================
// SERVER STARTUP
// ============================================

// Initialize database connection and start server
const initDb = async () => {
  await connect();  // Connect to MongoDB
  users = getCollection('users');
  candidates = getCollection('candidates');
  settings = getCollection('settings');
};

const PORT = process.env.PORT || 5000;

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to initialize MongoDB:', err);
    process.exit(1);
  });
