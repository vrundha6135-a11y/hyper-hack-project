const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  participants: [{
    userId:   { type: String },
    userName: { type: String },
    joinedAt: { type: Date, default: Date.now }
  }],
  isActive:  { type: Boolean, default: true },
  callType:  { type: String, enum: ['video', 'classroom'], default: 'video' },
  subtitleLanguage: { type: String, default: 'ISL' },
  transcript: [{ text: String, timestamp: Date, speaker: String }],
  summary:    { type: String, default: '' },
  duration:   { type: Number, default: 0 }, // seconds
  startedAt:  { type: Date, default: Date.now },
  endedAt:    { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
