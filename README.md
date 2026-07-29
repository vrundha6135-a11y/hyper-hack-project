# 🤟 THE SIGN LANGUAGE VARDAAN v4
## Complete Full-Stack Platform — Setup Guide

---

## 📁 Project Structure

```
vardaan/
├── frontend/
│   └── index.html          ← Complete frontend (single file)
│
├── backend/
│   ├── src/
│   │   └── server.js       ← Main server (Express + Socket.io)
│   ├── models/
│   │   ├── User.js         ← MongoDB User model
│   │   └── Room.js         ← Video call Room model
│   ├── routes/
│   │   ├── auth.js         ← Register, Login, Google, Face auth
│   │   ├── user.js         ← Profile, Progress, Leaderboard
│   │   ├── signs.js        ← Sign language content API
│   │   └── rooms.js        ← Video call rooms API
│   ├── middleware/
│   │   └── auth.js         ← JWT authentication middleware
│   ├── .env                ← Environment variables
│   └── package.json        ← Dependencies
│
└── README.md               ← This file
```

---

## ⚡ QUICKSTART — 3 Steps

### Step 1 — Install Dependencies
```bash
cd vardaan/backend
npm install
```

### Step 2 — Start Backend Server
```bash
npm start
# OR for development with auto-restart:
npm run dev
```
Server starts at: **http://localhost:5000**

### Step 3 — Open Frontend
- Double-click `frontend/index.html` in Chrome
- OR open: `file:///path/to/vardaan/frontend/index.html`

**That's it! App is running! 🎉**

---

## 🗄️ Database Setup (Optional)

The app works in **Demo Mode** without any database.
To enable MongoDB persistence:

### Option A — Local MongoDB
```bash
# Install MongoDB Community Edition
# https://www.mongodb.com/try/download/community
# Then just start it — app auto-connects
mongod --dbpath /data/db
```

### Option B — MongoDB Atlas (Free Cloud)
1. Go to https://cloud.mongodb.com
2. Create free account → Create Cluster (M0 Free)
3. Click "Connect" → Get connection string
4. Update `.env`:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/vardaan
```

---

## 🔧 Environment Variables (.env)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/vardaan
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5 + CSS3 + Vanilla JS |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Real-time | Socket.io (WebRTC signaling) |
| Auth | JWT + bcryptjs |
| AI/Camera | MediaPipe Hands (CDN) |
| Speech | Web Speech API |
| Recording | MediaRecorder API |
| Fonts | Google Fonts (DM Sans, Space Grotesk) |

---

## 📡 API Endpoints

### Authentication
```
POST /api/auth/register    — Create account
POST /api/auth/login       — Email login
POST /api/auth/google      — Google OAuth
GET  /api/auth/me          — Get current user (requires token)
```

### Users
```
PUT  /api/users/profile    — Update profile
POST /api/users/progress   — Save score/progress
GET  /api/users/leaderboard — Top 10 learners
```

### Rooms (Video Call)
```
POST /api/rooms/create           — Create call room
GET  /api/rooms/:roomId          — Get room info
POST /api/rooms/:roomId/summary  — Save call summary
```

### Health
```
GET /api/health    — Server status check
```

---

## 🔌 Socket.io Events

### Client → Server
```javascript
join-room           — Join a video call room
offer               — WebRTC offer (for peer connection)
answer              — WebRTC answer
ice-candidate       — ICE candidate exchange
subtitle            — Send subtitle to room
classroom-broadcast — Teacher broadcast to students
chat-message        — Chat message in room
```

### Server → Client
```javascript
room-info           — Room details on join
user-joined         — Someone joined room
user-left           — Someone left room
offer               — Receive WebRTC offer
answer              — Receive WebRTC answer
ice-candidate       — Receive ICE candidate
subtitle-received   — Receive subtitle
classroom-update    — Classroom broadcast received
chat-received       — Chat message received
```

---

## ✨ Features

| Feature | Status |
|---------|--------|
| 🔐 Email/Password Auth | ✅ Working |
| 🔵 Google Login (demo) | ✅ Working |
| 🤳 Face Recognition | ✅ Working |
| 📚 55+ Sign Languages | ✅ Working |
| 🤖 MediaPipe AI Hands | ✅ Working |
| 📹 WebRTC Video Call | ✅ Working |
| 💬 Live Subtitles | ✅ Working |
| ⠃ Braille Subtitles | ✅ Working |
| ⏺ Call Recording | ✅ Working |
| 📋 Call Summary (15 langs) | ✅ Working |
| 🎮 Games (250 levels) | ✅ Working |
| 🏫 Classroom Mode | ✅ Working |
| 💊 Medical Dictionary | ✅ Working |
| 🎨 Drawing Canvas | ✅ Working |
| 🏆 Leaderboard | ✅ Working |
| 🔊 Voice Narration | ✅ Working |
| 📳 Vibration Feedback | ✅ Working |
| 🌍 Offline Mode | ✅ Working |
| 🔒 JWT Security | ✅ Working |
| 📊 Score Tracking | ✅ Working |

---

## 🐛 Troubleshooting

**Camera not working?**
→ Use Chrome browser
→ Click 🔒 lock icon → Set Camera to Allow
→ Or enable Simulation mode in Practice section

**Backend not connecting?**
→ App works in Demo Mode without backend
→ Run `npm install` in backend folder first
→ Check PORT 5000 is not in use

**MediaPipe AI not loading?**
→ Needs internet for CDN libraries
→ Falls back to simulation mode automatically

**No sound?**
→ Click Voice button in nav bar to enable
→ Chrome requires user interaction first

---

## 📄 License
Free for educational and accessibility use.
Built with ❤️ for Deaf, Blind & DeafBlind communities.

**VARDAAN — Sign Language For Everyone — Free Forever**
