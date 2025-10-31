const express = require('express');
const protect = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validation');
const {
    getWorkouts,
    createWorkout,
    updateWorkout,
    deleteWorkout,
} = require('../controllers/workoutController');

const router = express.Router();

router.route('/')
    .get(protect, getWorkouts)
    .post(protect, validate('workout'), createWorkout);

router.route('/:id')
    .put(protect, validate('workout'), updateWorkout)
    .delete(protect, deleteWorkout);

module.exports = router;