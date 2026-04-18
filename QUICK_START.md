# ⚡ Quick Start Commands

## 🚀 The Three Commands (Run in 3 Different Terminals)

### Terminal 1: MongoDB
```bash
mongod
```

### Terminal 2: Backend (wait for MongoDB to start)
```bash
cd c:\vote1\backend
npm start
```

### Terminal 3: Frontend (wait for backend to start)
```bash
cd c:\vote1\frontend
npm start
```

Then open: **http://localhost:3000**

---

## 🎯 Or Use the Batch Script (Windows Only)

Double-click to start everything automatically:
```
c:\vote1\START_ALL.bat
```

This will:
- ✅ Start MongoDB
- ✅ Start Backend (port 5000)
- ✅ Start Frontend (port 3000)
- ✅ Open browser automatically

---

## 👤 Login Credentials

| Role | Username | Password | First Time |
|------|----------|----------|-----------|
| Voter | `any_name@vote.com` | `vote123` | Auto-created |
| Admin | `admin` | `admin123` | Pre-created |
| Government | `gov` | `gov123` | Pre-created |

---

## 📍 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| MongoDB | mongodb://localhost:27017 |
| MongoDB Compass | mongodb://localhost:27017 (in Compass app) |

---

## 🧪 Quick API Tests (in Terminal)

### Get Candidates
```bash
curl http://localhost:5000/api/candidates
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"voterId\":\"test@vote.com\",\"password\":\"vote123\",\"role\":\"voter\"}"
```

### Vote
```bash
curl -X POST http://localhost:5000/api/vote -H "Content-Type: application/json" -d "{\"voterId\":\"test@vote.com\",\"candidateId\":1}"
```

### Get Results
```bash
curl http://localhost:5000/api/results
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `backend/server.js` | Backend API (MongoDB-connected) |
| `backend/utils/mongo.js` | MongoDB connection logic |
| `frontend/src/App.js` | Main React app |
| `frontend/src/Login.js` | Login page |
| `frontend/src/Vote.js` | Voting page |
| `frontend/src/Result.js` | Results page |
| `frontend/src/AdminDashboard.js` | Admin panel |

---

## 🔧 Environment Variables (Optional)

Create a `.env` file in `backend/` to customize:

```
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=vote1
PORT=5000
```

---

## ❌ Troubleshooting

### Backend won't start
```bash
# Make sure dependencies are installed
cd c:\vote1\backend
npm install
npm start
```

### Frontend won't start
```bash
# Make sure dependencies are installed
cd c:\vote1\frontend
npm install
npm start
```

### MongoDB connection error
```bash
# Make sure MongoDB is running
mongod
```

### Port already in use
```bash
# Find and kill process on port 5000
netstat -ano | find "5000"
taskkill /PID <PID> /F
```

---

## 📊 Database Structure

MongoDB collections:

### `users`
```json
{
  "id": "john@vote.com",
  "password": "vote123",
  "role": "voter",
  "name": "Voter john@vote.com",
  "hasVoted": false
}
```

### `candidates`
```json
{
  "id": 1,
  "name": "Candidate A",
  "party": "Party 1",
  "symbol": "🌺",
  "votes": 5
}
```

### `settings`
```json
{
  "_id": "settings",
  "electionActive": true
}
```

---

## ✨ Features

- ✅ Real-time data save to MongoDB
- ✅ User auto-creation on first login
- ✅ Duplicate vote prevention
- ✅ Admin can add/delete candidates
- ✅ View live results
- ✅ Reset election (remove votes)
- ✅ Multiple concurrent users

---

## 🎓 Learn More

See `RUN_GUIDE.md` for detailed documentation.
