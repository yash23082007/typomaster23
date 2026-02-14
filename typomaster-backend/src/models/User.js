const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema
 * Stores user authentication data and profile information
 */
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [30, 'Username cannot exceed 30 characters'],
    match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  avatar: {
    type: String,
    default: ''
  },
  // Typing statistics (cached for quick access)
  stats: {
    totalTests: {
      type: Number,
      default: 0
    },
    bestWPM: {
      type: Number,
      default: 0
    },
    averageWPM: {
      type: Number,
      default: 0
    },
    averageAccuracy: {
      type: Number,
      default: 0
    },
    totalTimeTyping: {
      type: Number,
      default: 0 // in seconds
    },
    totalCharactersTyped: {
      type: Number,
      default: 0
    }
  },
  // Weak keys tracking (aggregated from all tests)
  weakKeys: [{
    key: String,
    errorCount: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

/**
 * Pre-save middleware to hash password
 */
userSchema.pre('save', async function(next) {
  // Only hash if password is modified
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Generate salt and hash password
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Method to compare entered password with hashed password
 */
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Method to update user stats after a test
 */
userSchema.methods.updateStats = async function(testResult) {
  const { wpm, accuracy, duration, totalChars, errorMap } = testResult;

  // Update totals
  this.stats.totalTests += 1;
  this.stats.totalTimeTyping += duration;
  this.stats.totalCharactersTyped += totalChars;

  // Update best WPM
  if (wpm > this.stats.bestWPM) {
    this.stats.bestWPM = wpm;
  }

  // Calculate new averages
  const prevTotal = this.stats.totalTests - 1;
  this.stats.averageWPM = Math.round(
    ((this.stats.averageWPM * prevTotal) + wpm) / this.stats.totalTests
  );
  this.stats.averageAccuracy = Math.round(
    (((this.stats.averageAccuracy * prevTotal) + accuracy) / this.stats.totalTests) * 10
  ) / 10;

  // Update weak keys
  if (errorMap) {
    Object.entries(errorMap).forEach(([key, count]) => {
      const existingKey = this.weakKeys.find(k => k.key === key);
      if (existingKey) {
        existingKey.errorCount += count;
      } else {
        this.weakKeys.push({ key, errorCount: count });
      }
    });

    // Sort weak keys by error count and keep top 20
    this.weakKeys.sort((a, b) => b.errorCount - a.errorCount);
    this.weakKeys = this.weakKeys.slice(0, 20);
  }

  await this.save();
};

/**
 * Static method to get leaderboard
 */
userSchema.statics.getLeaderboard = async function(limit = 10) {
  return this.find({ 'stats.totalTests': { $gt: 0 } })
    .select('username stats.bestWPM stats.averageWPM stats.averageAccuracy stats.totalTests')
    .sort({ 'stats.bestWPM': -1 })
    .limit(limit);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
