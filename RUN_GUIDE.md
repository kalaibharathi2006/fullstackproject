# 🗳️ Voting System - Complete Setup & Run Guide

## 📋 Prerequisites

Before running the system, ensure you have:
- **Node.js** installed (v14 or higher)
- **MongoDB** installed and running locally
- **npm** (comes with Node.js)

---

## 🚀 Step 1: Start MongoDB

MongoDB must be running for the backend to save data.

### Option A: MongoDB Service (Windows)
```bash
# MongoDB should auto-start if installed as a service
# Verify it's running on port 27017
```

### Option B: Start MongoDB Manually
```bash
# Open a terminal and run (if MongoDB is installed):
mongod
```

**Expected output:**
```
Server running on port 27017
Waiting for connections on port 27017
```

---

## 🔧 Step 2: Start the Backend Server

The backend handles all API requests and connects to MongoDB.

### Terminal 1: Backend
```bash
# Navigate to the backend directory
cd c:\vote1\backend

# Start the server (MongoDB-backed)
npm start
```

**Expected output:**
```
> vote-backend@1.0.0 start
> node server.js

Server running on port 5000
```

### What the Backend Does:
- ✅ Listens on `http://localhost:5000`
- ✅ Connects to MongoDB at `mongodb://localhost:27017`
- ✅ Creates/uses database: `vote1`
- ✅ Manages collections: `users`, `candidates`, `settings`
- ✅ Auto-seeds database from `data/database.json` on first run

---

## 🎨 Step 3: Start the Frontend

The frontend is the user interface for voting.

### Terminal 2: Frontend
```bash
# Navigate to the frontend directory
cd c:\vote1\frontend

# Install dependencies (only needed once)
npm install

# Start the React development server
npm start
```

**Expected output:**
```
> frontend@0.1.0 start
> react-scripts start

Compiled successfully!

You can now view frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.56.1:3000
```

---

## 🌐 Step 4: Access the Application

### Open in Browser:
```
http://localhost:3000
```

---

## 👥 Step 5: Login & Use

### Voter Login:
- **Username:** Any ID ending with `@vote.com`
  - Examples: `john@vote.com`, `alice@vote.com`, `bob@vote.com`
- **Password:** `vote123`
- **Role:** `voter`

**What happens:**
1. User enters ID and password
2. Backend checks MongoDB for the user
3. If user doesn't exist, it's auto-created in the database
4. User is logged in and can vote

### Admin Login:
- **Username:** `admin`
- **Password:** `admin123`
- **Role:** `admin`

**Admin can:**
- Add new candidates
- Delete candidates
- View all results
- Reset the election

### Government Login:
- **Username:** `gov`
- **Password:** `gov123`
- **Role:** `government`

---

## 🗳️ How Voting Works

### Process:
1. Voter logs in with `email@vote.com` credentials
2. Page shows list of candidates
3. Voter selects a candidate and votes
4. **Vote is instantly saved to MongoDB**
5. User marked as `hasVoted: true` in database
6. Voter cannot vote again (checked in database)

### Each Vote Updates:
- ✅ `candidates` collection → vote count increased by 1
- ✅ `users` collection → `hasVoted` set to `true`

---

## 📊 Check Results

### In Frontend:
- Click **"Results"** to see live vote counts from MongoDB

### Via API (Terminal):
```bash
# Get all candidates with vote counts
curl http://localhost:5000/api/results
```

**Response example:**
```json
{
  "candidates": [
    {"id": 1, "name": "Candidate A", "votes": 5, "symbol": "🌺"},
    {"id": 2, "name": "Candidate B", "votes": 3, "symbol": "✋"}
  ],
  "totalVotes": 8,
  "stats": {
    "totalVoters": 10,
    "votesCast": 8
  }
}
```

---

## 🧪 Test API Endpoints

### Terminal 3: Test Commands

#### 1. Login as a Voter
```bash
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"voterId\":\"testuser@vote.com\",\"password\":\"vote123\",\"role\":\"voter\"}"
```

#### 2. Get All Candidates
```bash
curl http://localhost:5000/api/candidates
```

#### 3. Add New Candidate (Admin only)
```bash
curl -X POST http://localhost:5000/api/candidates ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"New Candidate\",\"party\":\"New Party\",\"symbol\":\"⭐\"}"
```

#### 4. Cast a Vote
```bash
curl -X POST http://localhost:5000/api/vote ^
  -H "Content-Type: application/json" ^
  -d "{\"voterId\":\"testuser@vote.com\",\"candidateId\":1}"
```

#### 5. Get Results
```bash
curl http://localhost:5000/api/results
```

#### 6. Reset Election (Remove all votes)
```bash
curl -X POST http://localhost:5000/api/reset
```

---

## 🗄️ MongoDB Compass - View Database

### Connect to MongoDB Compass:
1. Open **MongoDB Compass**
2. Enter: `mongodb://localhost:27017`
3. Click **Connect**
4. Navigate to `vote1` database
5. View collections:
   - `users` → All voters
   - `candidates` → All candidates with vote counts
   - `settings` → Election settings

### Example Query in Compass:
```javascript
// Find all voters who have voted
db.users.find({hasVoted: true})

// Find a specific candidate
db.candidates.find({id: 1})

// Count total votes
db.candidates.aggregate([{$group: {_id: null, total: {$sum: "$votes"}}}])
```

---

## 📁 Project Structure

```
c:\vote1\
├── backend/
│   ├── server.js                 # Main backend server (MongoDB-connected)
│   ├── utils/
│   │   ├── mongo.js             # MongoDB connection & seed logic
│   │   └── db.js                # Old file (JSON-based, no longer used)
│   ├── data/
│   │   └── database.json        # Seed data (used on first MongoDB setup)
│   ├── package.json             # Backend dependencies (express, mongodb, cors)
│   └── node_modules/            # Installed packages
│
├── frontend/
│   ├── src/
│   │   ├── App.js               # Main app component
│   │   ├── Login.js             # Login page
│   │   ├── Vote.js              # Voting page
│   │   ├── Result.js            # Results page
│   │   ├── AdminDashboard.js    # Admin panel
│   │   └── context/
│   │       └── AuthContext.js   # User authentication state
│   ├── public/
│   │   └── index.html           # HTML template
│   ├── package.json             # Frontend dependencies (react, react-scripts)
│   └── node_modules/            # Installed packages
│
├── package.json                 # Root project file
└── RUN_GUIDE.md                 # This file
```

---

## ⚠️ Troubleshooting

### Issue: Backend connection refused
```
Server running on port 5000... but MongoDB error
```
**Solution:** Make sure MongoDB is running
```bash
# Start MongoDB if not running
mongod
```

### Issue: Port 5000 already in use
```
EADDRINUSE: address already in use :::5000
```
**Solution:** Kill the process using port 5000 or use a different port
```bash
# Change backend port in backend/server.js (last line):
const PORT = process.env.PORT || 5001;  // Use 5001 instead
```

### Issue: Frontend not connecting to backend
```
CORS Error or API not responding
```
**Solution:** Ensure backend is running on `http://localhost:5000`

### Issue: MongoDB database not found
```
Database 'vote1' not found
```
**Solution:** This is normal. MongoDB creates it automatically on first connection.

---

## 🔄 Full Startup Sequence (Copy-Paste)

### Terminal 1: MongoDB
```bash
mongod
```

### Terminal 2: Backend (wait for MongoDB to start first)
```bash
cd c:\vote1\backend && npm start
```

### Terminal 3: Frontend (wait for backend to start first)
```bash
cd c:\vote1\frontend && npm start
```

### Terminal 4: Optional - Test API
```bash
# Wait for frontend to compile, then test endpoints
curl http://localhost:5000/api/candidates
```

---

## 📝 Key Points

✅ **All data is saved to MongoDB** — not JSON files  
✅ **Users auto-create on first login** — with `@vote.com` IDs  
✅ **Votes cannot be duplicated** — checked against `hasVoted` in database  
✅ **Results update in real-time** — from MongoDB  
✅ **Admin can add/delete candidates** — changes persist to database  
✅ **Election can be reset** — clears votes, keeps users  

---

## 🎯 Summary

1. **Start MongoDB** → `mongod`
2. **Start Backend** → `npm start` in `backend/`
3. **Start Frontend** → `npm start` in `frontend/`
4. **Open Browser** → `http://localhost:3000`
5. **Login** → Any `user@vote.com` with password `vote123`
6. **Vote** → Data saves to MongoDB instantly
7. **Check Results** → Live data from database

**Everything is connected. Every action updates the database.** 🎉
