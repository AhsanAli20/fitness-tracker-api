const express = require('express');
const protect = require('../middleware/authMiddleware');
const {
    getWeeklyWorkoutStats,
    getWeeklyNutritionStats,
    getProgressSummary,
    getDailyBreakdown
} = require('../controllers/insightsController');

const router = express.Router();

router.get('/workouts/weekly', protect, getWeeklyWorkoutStats);
router.get('/meals/weekly', protect, getWeeklyNutritionStats);
router.get('/progress', protect, getProgressSummary);
router.get('/daily', protect, getDailyBreakdown);

module.exports = router;