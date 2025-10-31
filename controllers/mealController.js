const asyncHandler = require('express-async-handler');
const Meal = require('../models/Meal');

// @desc    Get all meals for logged-in user
// @route   GET /api/meals
// @access  Private
const getMeals = asyncHandler(async (req, res) => {
    const meals = await Meal.find({ user: req.user._id }).sort({ date: -1 });
    res.status(200).json(meals);
});

// @desc    Create a new meal log
// @route   POST /api/meals
// @access  Private
const createMeal = asyncHandler(async (req, res) => {
    const { foodItems, date } = req.body;

    if (!foodItems || foodItems.length === 0) {
        res.status(400);
        throw new Error('Please add at least one food item');
    }

    // Calculate total calories
    const totalCalories = foodItems.reduce((sum, item) => sum + item.calories, 0);

    const meal = await Meal.create({
        user: req.user._id,
        foodItems,
        totalCalories,
        date: date || Date.now(),
    });

    res.status(201).json(meal);
});

// @desc    Update a meal log
// @route   PUT /api/meals/:id
// @access  Private
const updateMeal = asyncHandler(async (req, res) => {
    const meal = await Meal.findById(req.params.id);

    if (!meal) {
        res.status(404);
        throw new Error('Meal not found');
    }

    if (meal.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to update this meal');
    }

    // Recalculate total calories if foodItems updated
    if (req.body.foodItems) {
        req.body.totalCalories = req.body.foodItems.reduce(
            (sum, item) => sum + item.calories, 
            0
        );
    }

    const updatedMeal = await Meal.findByIdAndUpdate(
        req.params.id, 
        req.body, 
        { new: true }
    );

    res.status(200).json(updatedMeal);
});

// @desc    Delete a meal log
// @route   DELETE /api/meals/:id
// @access  Private
const deleteMeal = asyncHandler(async (req, res) => {
    const meal = await Meal.findById(req.params.id);

    if (!meal) {
        res.status(404);
        throw new Error('Meal not found');
    }

    if (meal.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to delete this meal');
    }

    await meal.deleteOne();

    res.status(200).json({ id: req.params.id, message: 'Meal removed successfully' });
});

module.exports = { 
    getMeals, 
    createMeal, 
    updateMeal, 
    deleteMeal 
};