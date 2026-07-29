const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

let Room;
try { Room = require('../models/Room'); } catch(e) {}
const isDB = () => { try { return require('mongoose').connection.readyState===1; } catch(e){ return false; } };

const demoRooms = new Map();

function genRoomId() {
  return Math.random().toString(36).substring(2,8).toUpperCase();
}

// Create room
router.post('/create', protect, async (req, res) => {
  const { callType, subtitleLanguage } = req.body;
  const roomId = genRoomId();
  try {
    if (isDB() && Room) {
      const room = await Room.create({ roomId, createdBy: req.user.id, callType: callType||'video', subtitleLanguage: subtitleLanguage||'ISL' });
      return res.json({ success: true, roomId: room.roomId });
    }
    const room = { roomId, createdBy: req.user.id, participants: [], isActive: true, callType: callType||'video', subtitleLanguage: subtitleLanguage||'ISL', transcript: [], startedAt: new Date() };
    demoRooms.set(roomId, room);
    res.json({ success: true, roomId });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// Get room info
router.get('/:roomId', async (req, res) => {
  const { roomId } = req.params;
  try {
    if (isDB() && Room) {
      const room = await Room.findOne({ roomId });
      if (!room) return res.status(404).json({ error: 'Room not found' });
      return res.json({ success: true, room });
    }
    const room = demoRooms.get(roomId.toUpperCase());
    if (!room) return res.json({ success: true, room: { roomId, isActive: true, participants: [] } });
    res.json({ success: true, room });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

// Save call summary
router.post('/:roomId/summary', protect, async (req, res) => {
  const { summary, transcript, duration } = req.body;
  try {
    if (isDB() && Room) {
      await Room.findOneAndUpdate({ roomId: req.params.roomId }, { summary, transcript, duration, endedAt: new Date(), isActive: false });
    } else {
      const room = demoRooms.get(req.params.roomId);
      if (room) { room.summary = summary; room.transcript = transcript; room.duration = duration; }
    }
    res.json({ success: true, message: 'Summary saved' });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
