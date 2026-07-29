const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter valid email']
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  password: {
    type: String,
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  googleId: { type: String, default: '' },
  faceId:   { type: String, default: '' },
  avatar:   { type: String, default: '' },

  disabilityType: {
    type: String,
    enum: ['deaf', 'blind', 'deafblind', 'supporter'],
    default: 'deaf'
  },

  // Learning Progress
  score:       { type: Number, default: 0 },
  streak:      { type: Number, default: 0 },
  lastActive:  { type: Date, default: Date.now },
  totalSigns:  { type: Number, default: 0 },
  badges:      [{ type: String }],

  // Settings
  settings: {
    voiceEnabled:      { type: Boolean, default: true },
    vibrationEnabled:  { type: Boolean, default: true },
    brailleMode:       { type: Boolean, default: false },
    highContrast:      { type: Boolean, default: false },
    preferredLanguage: { type: String,  default: 'ISL' },
    fontSize:          { type: Number,  default: 16 }
  },

  // Game Progress
  gameProgress: {
    deaf:      { type: Number, default: 0 },
    blind:     { type: Number, default: 0 },
    deafblind: { type: Number, default: 0 }
  },

  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    default: 'student'
  },

  isActive:  { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare passwords
userSchema.methods.matchPassword = async function(enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

// Update streak
userSchema.methods.updateStreak = function() {
  const today = new Date();
  const lastActive = new Date(this.lastActive);
  const diffDays = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) this.streak += 1;
  else if (diffDays > 1) this.streak = 1;
  this.lastActive = today;
};

module.exports = mongoose.model('User', userSchema);
