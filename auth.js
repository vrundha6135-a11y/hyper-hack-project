const express = require('express');
const router = express.Router();
const { generateToken, DEMO_USERS } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

let User;
try { User = require('../models/User'); } catch(e) {}

// Helper: check DB connected
const isDBConnected = () => {
  try {
    const mongoose = require('mongoose');
    return mongoose.connection.readyState === 1;
  } catch(e) { return false; }
};

// ─── REGISTER ───
router.post('/register', async (req, res) => {
  const { name, email, phone, password, disabilityType } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  try {
    if (isDBConnected() && User) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ error: 'Email already registered' });
      const user = await User.create({ name, email, phone, password, disabilityType: disabilityType || 'deaf' });
      const token = generateToken(user._id.toString());
      return res.status(201).json({
        success: true,
        token,
        user: { id: user._id, name: user.name, email: user.email, disabilityType: user.disabilityType, score: 0, badges: [], settings: user.settings }
      });
    }
    // Demo mode
    for (const [, u] of DEMO_USERS) {
      if (u.email === email) return res.status(400).json({ error: 'Email already registered' });
    }
    const id = uuidv4();
    const newUser = { id, name, email, phone: phone||'', password, disabilityType: disabilityType||'deaf', score: 0, streak: 0, badges: [], settings: { voiceEnabled: true, vibrationEnabled: true, brailleMode: false, highContrast: false, preferredLanguage: 'ISL', fontSize: 16 }, gameProgress: { deaf: 0, blind: 0, deafblind: 0 }, createdAt: new Date().toISOString() };
    DEMO_USERS.set(id, newUser);
    const token = generateToken(id);
    const { password: _, ...safeUser } = newUser;
    return res.status(201).json({ success: true, token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── LOGIN ───
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  try {
    if (isDBConnected() && User) {
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      user.updateStreak();
      await user.save();
      const token = generateToken(user._id.toString());
      return res.json({
        success: true, token,
        user: { id: user._id, name: user.name, email: user.email, disabilityType: user.disabilityType, score: user.score, streak: user.streak, badges: user.badges, settings: user.settings, gameProgress: user.gameProgress }
      });
    }
    // Demo mode
    for (const [id, u] of DEMO_USERS) {
      if (u.email === email && u.password === password) {
        const token = generateToken(id);
        const { password: _, ...safeUser } = u;
        return res.json({ success: true, token, user: safeUser });
      }
    }
    return res.status(401).json({ error: 'Account not found — please register' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GOOGLE AUTH (Simulated) ───
router.post('/google', async (req, res) => {
  const { name, email, googleId, avatar } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    if (isDBConnected() && User) {
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({ name: name||'Google User', email, googleId: googleId||'', avatar: avatar||'', disabilityType: 'deaf' });
      }
      const token = generateToken(user._id.toString());
      return res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, disabilityType: user.disabilityType, score: user.score, badges: user.badges, settings: user.settings } });
    }
    // Demo mode
    for (const [id, u] of DEMO_USERS) {
      if (u.email === email) {
        const token = generateToken(id);
        const { password: _, ...safeUser } = u;
        return res.json({ success: true, token, user: safeUser });
      }
    }
    const id = uuidv4();
    const newUser = { id, name: name||'Google User', email, googleId: googleId||'', avatar: avatar||'', disabilityType: 'deaf', score: 0, streak: 0, badges: [], settings: { voiceEnabled: true, vibrationEnabled: true, brailleMode: false, highContrast: false, preferredLanguage: 'ISL', fontSize: 16 }, gameProgress: { deaf: 0, blind: 0, deafblind: 0 }, createdAt: new Date().toISOString() };
    DEMO_USERS.set(id, newUser);
    const token = generateToken(id);
    return res.json({ success: true, token, user: newUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET CURRENT USER ───
router.get('/me', require('../middleware/auth').protect, async (req, res) => {
  try {
    if (isDBConnected() && User) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json({ success: true, user });
    }
    const user = DEMO_USERS.get(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { password: _, ...safe } = user;
    res.json({ success: true, user: safe });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
