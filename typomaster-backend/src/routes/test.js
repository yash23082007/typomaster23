const express = require('express');
const { body } = require('express-validator');
const {
  saveTestResult,
  getTestHistory,
  getTestResult,
  getAnalytics,
  getLeaderboard,
  deleteTestResult
} = require('../controllers/testController');
const { authMiddleware, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @route   POST /api/test/save
 * @desc    Save a typing test result
 * @access  Private
 */
router.post(
  '/save',
  authMiddleware,
  [
    body('wpm')
      .isNumeric()
      .withMessage('WPM must be a number')
      .custom(val => val >= 0 && val <= 300)
      .withMessage('WPM must be between 0 and 300'),
    body('cpm')
      .isNumeric()
      .withMessage('CPM must be a number'),
    body('accuracy')
      .isNumeric()
      .withMessage('Accuracy must be a number')
      .custom(val => val >= 0 && val <= 100)
      .withMessage('Accuracy must be between 0 and 100'),
    body('correctChars')
      .isNumeric()
      .withMessage('Correct characters must be a number'),
    body('incorrectChars')
      .isNumeric()
      .withMessage('Incorrect characters must be a number'),
    body('totalChars')
      .isNumeric()
      .withMessage('Total characters must be a number'),
    body('testMode')
      .isIn(['time', 'words', 'custom'])
      .withMessage('Invalid test mode'),
    body('duration')
      .isNumeric()
      .withMessage('Duration must be a number')
  ],
  saveTestResult
);

/**
 * @route   GET /api/test/history
 * @desc    Get user's test history
 * @access  Private
 */
router.get('/history', authMiddleware, getTestHistory);

/**
 * @route   GET /api/test/analytics
 * @desc    Get user's analytics and stats
 * @access  Private
 */
router.get('/analytics', authMiddleware, getAnalytics);

/**
 * @route   GET /api/test/leaderboard
 * @desc    Get global leaderboard
 * @access  Public (with optional auth for user rank)
 */
router.get('/leaderboard', optionalAuth, getLeaderboard);

/**
 * @route   GET /api/test/:id
 * @desc    Get single test result
 * @access  Private
 */
router.get('/:id', authMiddleware, getTestResult);

/**
 * @route   DELETE /api/test/:id
 * @desc    Delete a test result
 * @access  Private
 */
router.delete('/:id', authMiddleware, deleteTestResult);

module.exports = router;
