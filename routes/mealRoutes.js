const express = require('express');
const protect = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validation');
const {
    getMeals,
    createMeal,
    updateMeal,
    deleteMeal,
} = require('../controllers/mealController');

const router = express.Router();

router.route('/')
    .get(protect, getMeals)
    .post(protect, validate('meal'), createMeal);

router.route('/:id')
    .put(protect, validate('meal'), updateMeal)
    .delete(protect, deleteMeal);

module.exports = router;