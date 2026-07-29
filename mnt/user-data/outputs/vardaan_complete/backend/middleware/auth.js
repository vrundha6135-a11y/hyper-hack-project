const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Demo users when DB not connected
const DEMO_USERS = new Map();

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({ error: 'Not authorized — no token' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'vardaan_secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalid or expired' });
  }
};

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'vardaan_secret', {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

module.exports = { protect, generateToken, DEMO_USERS };
