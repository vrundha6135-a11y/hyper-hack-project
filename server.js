const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('../routes/auth');
const userRoutes = require('../routes/user');
const signRoutes = require('../routes/signs');
const roomRoutes = require('../routes/rooms');

const app = express();
const server = http.createServer(app);

// ─── Socket.io for WebRTC Signaling ───
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST']
  }
});

// ─── Security Middleware ───
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Rate Limiting ───
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// ─── MongoDB Connection ───
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/vardaan')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.log('⚠️  MongoDB not connected — running in demo mode');
    console.log('   To connect: update MONGO_URI in .env file');
  });

// ─── API Routes ───
app.use('/api/auth',  authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/signs', signRoutes);
app.use('/api/rooms', roomRoutes);

// ─── Health Check ───
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'VARDAAN API',
    version: '4.0.0',
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'demo-mode'
  });
});

// ─── Serve Frontend in Production ───
const path = require('path');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/build/index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({ message: '🤟 VARDAAN API Running!', docs: '/api/health' });
  });
}

// ─── Error Handler ───
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Server Error' });
});

// ════════════════════════════════════
// SOCKET.IO — WebRTC Signaling Server
// ════════════════════════════════════
const rooms = new Map();
const users = new Map();

io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // ─── Join Room ───
  socket.on('join-room', ({ roomId, userName, userId }) => {
    socket.join(roomId);
    users.set(socket.id, { roomId, userName, userId });

    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    rooms.get(roomId).add(socket.id);

    const roomUsers = [...rooms.get(roomId)].filter(id => id !== socket.id);

    // Tell existing users someone joined
    socket.to(roomId).emit('user-joined', {
      userId: socket.id,
      userName,
      roomSize: rooms.get(roomId).size
    });

    // Tell new user about existing users
    socket.emit('room-info', {
      roomId,
      existingUsers: roomUsers,
      roomSize: rooms.get(roomId).size
    });

    console.log(`👥 Room ${roomId}: ${rooms.get(roomId).size} users`);
  });

  // ─── WebRTC Signaling ───
  socket.on('offer', ({ offer, targetId }) => {
    socket.to(targetId).emit('offer', { offer, fromId: socket.id });
  });

  socket.on('answer', ({ answer, targetId }) => {
    socket.to(targetId).emit('answer', { answer, fromId: socket.id });
  });

  socket.on('ice-candidate', ({ candidate, targetId }) => {
    socket.to(targetId).emit('ice-candidate', { candidate, fromId: socket.id });
  });

  // ─── Subtitles ───
  socket.on('subtitle', ({ text, braille, language, roomId }) => {
    socket.to(roomId).emit('subtitle-received', {
      text, braille, language,
      timestamp: Date.now()
    });
  });

  // ─── Classroom Broadcast ───
  socket.on('classroom-broadcast', ({ text, sign, roomId }) => {
    io.to(roomId).emit('classroom-update', { text, sign, timestamp: Date.now() });
  });

  // ─── Chat Message ───
  socket.on('chat-message', ({ message, roomId, userName }) => {
    io.to(roomId).emit('chat-received', {
      message, userName,
      timestamp: Date.now()
    });
  });

  // ─── Disconnect ───
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      const { roomId } = user;
      if (rooms.has(roomId)) {
        rooms.get(roomId).delete(socket.id);
        if (rooms.get(roomId).size === 0) rooms.delete(roomId);
      }
      socket.to(roomId).emit('user-left', { userId: socket.id });
      users.delete(socket.id);
    }
    console.log(`🔌 User disconnected: ${socket.id}`);
  });
});

// ─── Start Server ───
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 VARDAAN Server running on http://localhost:${PORT}`);
  console.log(`📡 Socket.io ready for WebRTC signaling`);
  console.log(`🌍 API available at http://localhost:${PORT}/api`);
  console.log(`\n✨ Open frontend/index.html in browser to start!\n`);
});

module.exports = { app, io };
