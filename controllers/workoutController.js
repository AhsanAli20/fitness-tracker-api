const asyncHandler = require('express-async-handler');
const Workout = require('../models/Workout');

// @desc    Get all workouts for the logged-in user
// @route   GET /api/workouts
// @access  Private
const getWorkouts = asyncHandler(async (req, res) => {
    const workouts = await Workout.find({ user: req.user._id }).sort({ date: -1 });
    res.status(200).json(workouts);
});

// @desc    Create a new workout log
// @route   POST /api/workouts
// @access  Private
const createWorkout = asyncHandler(async (req, res) => {
    const { type, duration, caloriesBurned, date } = req.body;

    if (!type || !duration || !caloriesBurned) {
        res.status(400);
        throw new Error('Please include all required fields: type, duration, and caloriesBurned');
    }

    const workout = await Workout.create({
        user: req.user._id,
        type,
        duration,
        caloriesBurned,
        date: date || Date.now(),
    });

    res.status(201).json(workout);
});

// @desc    Update a specific workout log
// @route   PUT /api/workouts/:id
// @access  Private
const updateWorkout = asyncHandler(async (req, res) => {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
        res.status(404);
        throw new Error('Workout not found');
    }

    if (workout.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to update this workout');
    }

    const updatedWorkout = await Workout.findByIdAndUpdate(
        req.params.id, 
        req.body, 
        { new: true }
    );

    res.status(200).json(updatedWorkout);
});

// @desc    Delete a specific workout log
// @route   DELETE /api/workouts/:id
// @access  Private
const deleteWorkout = asyncHandler(async (req, res) => {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
        res.status(404);
        throw new Error('Workout not found');
    }

    if (workout.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to delete this workout');
    }

    await workout.deleteOne();

    res.status(200).json({ id: req.params.id, message: 'Workout removed successfully' });
});

module.exports = { 
    getWorkouts, 
    createWorkout, 
    updateWorkout, 
    deleteWorkout 
};