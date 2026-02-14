const mongoose = require('mongoose');

/**
 * Test Result Schema
 * Stores individual typing test results
 */
const testResultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  // Core metrics
  wpm: {
    type: Number,
    required: true,
    min: 0,
    max: 300
  },
  rawWpm: {
    type: Number,
    required: true,
    min: 0
  },
  cpm: {
    type: Number,
    required: true,
    min: 0
  },
  accuracy: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  // Character counts
  correctChars: {
    type: Number,
    required: true,
    min: 0
  },
  incorrectChars: {
    type: Number,
    required: true,
    min: 0
  },
  totalChars: {
    type: Number,
    required: true,
    min: 0
  },
  backspaceCount: {
    type: Number,
    default: 0
  },
  // Test configuration
  testMode: {
    type: String,
    enum: ['time', 'words', 'custom'],
    required: true
  },
  duration: {
    type: Number, // in seconds
    required: true
  },
  // Error tracking
  mistypedChars: [{
    expected: String,
    typed: String
  }],
  errorMap: {
    type: Map,
    of: Number,
    default: {}
  },
  // Problematic keys (sorted by frequency)
  problematicKeys: [{
    key: String,
    count: Number
  }],
  // Text used for the test (optional, for custom texts)
  textUsed: {
    type: String,
    maxlength: 5000
  },
  // Timestamp
  completedAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Compound index for user queries with sorting
testResultSchema.index({ user: 1, completedAt: -1 });

// Index for leaderboard queries
testResultSchema.index({ wpm: -1, accuracy: -1 });

/**
 * Static method to get user's test history
 */
testResultSchema.statics.getUserHistory = async function(userId, limit = 50, skip = 0) {
  return this.find({ user: userId })
    .sort({ completedAt: -1 })
    .skip(skip)
    .limit(limit)
    .select('-textUsed -mistypedChars'); // Exclude large fields
};

/**
 * Static method to get user's best results
 */
testResultSchema.statics.getUserBestResults = async function(userId) {
  const results = await this.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$user',
        bestWPM: { $max: '$wpm' },
        bestAccuracy: { $max: '$accuracy' },
        averageWPM: { $avg: '$wpm' },
        averageAccuracy: { $avg: '$accuracy' },
        totalTests: { $sum: 1 },
        totalTime: { $sum: '$duration' },
        totalChars: { $sum: '$totalChars' }
      }
    }
  ]);

  return results[0] || null;
};

/**
 * Static method to get improvement trend
 */
testResultSchema.statics.getImprovementTrend = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return this.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        completedAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$completedAt' }
        },
        avgWPM: { $avg: '$wpm' },
        avgAccuracy: { $avg: '$accuracy' },
        testsCount: { $sum: 1 },
        bestWPM: { $max: '$wpm' }
      }
    },
    { $sort: { '_id': 1 } }
  ]);
};

/**
 * Static method to get weak keys analysis
 */
testResultSchema.statics.getWeakKeysAnalysis = async function(userId) {
  const results = await this.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    { $unwind: '$problematicKeys' },
    {
      $group: {
        _id: '$problematicKeys.key',
        totalErrors: { $sum: '$problematicKeys.count' }
      }
    },
    { $sort: { totalErrors: -1 } },
    { $limit: 15 }
  ]);

  return results.map(r => ({ key: r._id, errorCount: r.totalErrors }));
};

/**
 * Static method to get global leaderboard
 */
testResultSchema.statics.getGlobalLeaderboard = async function(limit = 50) {
  return this.aggregate([
    {
      $group: {
        _id: '$user',
        bestWPM: { $max: '$wpm' },
        avgWPM: { $avg: '$wpm' },
        avgAccuracy: { $avg: '$accuracy' },
        testsCount: { $sum: 1 }
      }
    },
    { $match: { testsCount: { $gte: 3 } } }, // Minimum 3 tests to qualify
    { $sort: { bestWPM: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'userInfo'
      }
    },
    { $unwind: '$userInfo' },
    {
      $project: {
        username: '$userInfo.username',
        bestWPM: 1,
        avgWPM: { $round: ['$avgWPM', 0] },
        avgAccuracy: { $round: ['$avgAccuracy', 1] },
        testsCount: 1
      }
    }
  ]);
};

const TestResult = mongoose.model('TestResult', testResultSchema);

module.exports = TestResult;
