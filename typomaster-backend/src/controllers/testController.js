const TestResult = require('../models/TestResult');
const User = require('../models/User');
const { validationResult } = require('express-validator');

/**
 * @desc    Save a typing test result
 * @route   POST /api/test/save
 * @access  Private
 */
const saveTestResult = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      wpm,
      rawWpm,
      cpm,
      accuracy,
      correctChars,
      incorrectChars,
      totalChars,
      backspaceCount,
      testMode,
      duration,
      mistypedChars,
      errorMap,
      problematicKeys,
      textUsed
    } = req.body;

    // Create test result
    const testResult = await TestResult.create({
      user: req.userId,
      wpm,
      rawWpm: rawWpm || wpm,
      cpm,
      accuracy,
      correctChars,
      incorrectChars,
      totalChars,
      backspaceCount: backspaceCount || 0,
      testMode,
      duration,
      mistypedChars: mistypedChars || [],
      errorMap: errorMap || {},
      problematicKeys: problematicKeys || [],
      textUsed: textUsed ? textUsed.substring(0, 5000) : undefined
    });

    // Update user stats
    const user = await User.findById(req.userId);
    await user.updateStats({
      wpm,
      accuracy,
      duration,
      totalChars,
      errorMap
    });

    res.status(201).json({
      success: true,
      message: 'Test result saved successfully',
      data: { testResult }
    });
  } catch (error) {
    console.error('Save test result error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save test result'
    });
  }
};

/**
 * @desc    Get user's test history
 * @route   GET /api/test/history
 * @access  Private
 */
const getTestHistory = async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;

    const history = await TestResult.getUserHistory(
      req.userId,
      parseInt(limit),
      parseInt(skip)
    );

    const total = await TestResult.countDocuments({ user: req.userId });

    res.status(200).json({
      success: true,
      data: {
        tests: history,
        total,
        hasMore: skip + history.length < total
      }
    });
  } catch (error) {
    console.error('Get test history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test history'
    });
  }
};

/**
 * @desc    Get single test result
 * @route   GET /api/test/:id
 * @access  Private
 */
const getTestResult = async (req, res) => {
  try {
    const testResult = await TestResult.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!testResult) {
      return res.status(404).json({
        success: false,
        message: 'Test result not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { testResult }
    });
  } catch (error) {
    console.error('Get test result error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch test result'
    });
  }
};

/**
 * @desc    Get user's analytics/stats
 * @route   GET /api/test/analytics
 * @access  Private
 */
const getAnalytics = async (req, res) => {
  try {
    // Get best results
    const bestResults = await TestResult.getUserBestResults(req.userId);

    // Get improvement trend (last 30 days)
    const improvementTrend = await TestResult.getImprovementTrend(req.userId, 30);

    // Get weak keys analysis
    const weakKeys = await TestResult.getWeakKeysAnalysis(req.userId);

    // Get recent tests for chart
    const recentTests = await TestResult.find({ user: req.userId })
      .sort({ completedAt: -1 })
      .limit(20)
      .select('wpm accuracy duration testMode completedAt');

    res.status(200).json({
      success: true,
      data: {
        summary: bestResults || {
          bestWPM: 0,
          bestAccuracy: 0,
          averageWPM: 0,
          averageAccuracy: 0,
          totalTests: 0,
          totalTime: 0,
          totalChars: 0
        },
        improvementTrend,
        weakKeys,
        recentTests: recentTests.reverse() // Chronological order
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics'
    });
  }
};

/**
 * @desc    Get global leaderboard
 * @route   GET /api/test/leaderboard
 * @access  Public
 */
const getLeaderboard = async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const leaderboard = await TestResult.getGlobalLeaderboard(parseInt(limit));

    // If user is authenticated, get their rank
    let userRank = null;
    if (req.userId) {
      const userBest = await TestResult.findOne({ user: req.userId })
        .sort({ wpm: -1 })
        .select('wpm');

      if (userBest) {
        const higherCount = await TestResult.aggregate([
          {
            $group: {
              _id: '$user',
              bestWPM: { $max: '$wpm' }
            }
          },
          { $match: { bestWPM: { $gt: userBest.wpm } } },
          { $count: 'count' }
        ]);

        userRank = (higherCount[0]?.count || 0) + 1;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        leaderboard,
        userRank
      }
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard'
    });
  }
};

/**
 * @desc    Delete a test result
 * @route   DELETE /api/test/:id
 * @access  Private
 */
const deleteTestResult = async (req, res) => {
  try {
    const testResult = await TestResult.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!testResult) {
      return res.status(404).json({
        success: false,
        message: 'Test result not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Test result deleted successfully'
    });
  } catch (error) {
    console.error('Delete test result error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete test result'
    });
  }
};

module.exports = {
  saveTestResult,
  getTestHistory,
  getTestResult,
  getAnalytics,
  getLeaderboard,
  deleteTestResult
};
