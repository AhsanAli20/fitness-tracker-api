const asyncHandler = require('express-async-handler');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');

// @desc    Get weekly workout statistics
// @route   GET /api/insights/workouts/weekly
// @access  Private
const getWeeklyWorkoutStats = asyncHandler(async (req, res) => {
    // Last 7 days ka data
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const workouts = await Workout.find({
        user: req.user._id,
        date: { $gte: sevenDaysAgo }
    });

    // Calculate statistics
    const totalWorkouts = workouts.length;
    const totalCaloriesBurned = workouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
    const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0);
    const avgCaloriesPerWorkout = totalWorkouts > 0 ? (totalCaloriesBurned / totalWorkouts).toFixed(2) : 0;
    const avgDuration = totalWorkouts > 0 ? (totalDuration / totalWorkouts).toFixed(2) : 0;

    // Workout type breakdown
    const workoutTypeBreakdown = workouts.reduce((acc, workout) => {
        acc[workout.type] = (acc[workout.type] || 0) + 1;
        return acc;
    }, {});

    res.status(200).json({
        period: 'Last 7 Days',
        totalWorkouts,
        totalCaloriesBurned,
        totalDuration,
        avgCaloriesPerWorkout: parseFloat(avgCaloriesPerWorkout),
        avgDuration: parseFloat(avgDuration),
        workoutTypeBreakdown
    });
});

// @desc    Get weekly nutrition statistics
// @route   GET /api/insights/meals/weekly
// @access  Private
const getWeeklyNutritionStats = asyncHandler(async (req, res) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const meals = await Meal.find({
        user: req.user._id,
        date: { $gte: sevenDaysAgo }
    });

    // Calculate statistics
    const totalMeals = meals.length;
    const totalCalories = meals.reduce((sum, m) => sum + m.totalCalories, 0);
    const avgCaloriesPerDay = totalMeals > 0 ? (totalCalories / 7).toFixed(2) : 0;

    // Nutrition breakdown
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFats = 0;

    meals.forEach(meal => {
        meal.foodItems.forEach(item => {
            totalProtein += item.protein || 0;
            totalCarbs += item.carbs || 0;
            totalFats += item.fats || 0;
        });
    });

    res.status(200).json({
        period: 'Last 7 Days',
        totalMeals,
        totalCalories,
        avgCaloriesPerDay: parseFloat(avgCaloriesPerDay),
        macros: {
            totalProtein: parseFloat(totalProtein.toFixed(2)),
            totalCarbs: parseFloat(totalCarbs.toFixed(2)),
            totalFats: parseFloat(totalFats.toFixed(2))
        }
    });
});

// @desc    Get overall progress summary
// @route   GET /api/insights/progress
// @access  Private
const getProgressSummary = asyncHandler(async (req, res) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Last 7 days
    const weeklyWorkouts = await Workout.find({
        user: req.user._id,
        date: { $gte: sevenDaysAgo }
    });

    const weeklyMeals = await Meal.find({
        user: req.user._id,
        date: { $gte: sevenDaysAgo }
    });

    // Last 30 days
    const monthlyWorkouts = await Workout.find({
        user: req.user._id,
        date: { $gte: thirtyDaysAgo }
    });

    const monthlyMeals = await Meal.find({
        user: req.user._id,
        date: { $gte: thirtyDaysAgo }
    });

    // Weekly stats
    const weeklyCaloriesBurned = weeklyWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
    const weeklyCaloriesConsumed = weeklyMeals.reduce((sum, m) => sum + m.totalCalories, 0);

    // Monthly stats
    const monthlyCaloriesBurned = monthlyWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
    const monthlyCaloriesConsumed = monthlyMeals.reduce((sum, m) => sum + m.totalCalories, 0);

    res.status(200).json({
        weekly: {
            workouts: weeklyWorkouts.length,
            caloriesBurned: weeklyCaloriesBurned,
            meals: weeklyMeals.length,
            caloriesConsumed: weeklyCaloriesConsumed,
            netCalories: weeklyCaloriesConsumed - weeklyCaloriesBurned
        },
        monthly: {
            workouts: monthlyWorkouts.length,
            caloriesBurned: monthlyCaloriesBurned,
            meals: monthlyMeals.length,
            caloriesConsumed: monthlyCaloriesConsumed,
            netCalories: monthlyCaloriesConsumed - monthlyCaloriesBurned
        }
    });
});

// @desc    Get daily breakdown for a specific date range
// @route   GET /api/insights/daily?startDate=2025-10-25&endDate=2025-10-31
// @access  Private
const getDailyBreakdown = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
        res.status(400);
        throw new Error('Please provide startDate and endDate');
    }

    const workouts = await Workout.find({
        user: req.user._id,
        date: { $gte: new Date(startDate), $lte: new Date(endDate) }
    }).sort({ date: 1 });

    const meals = await Meal.find({
        user: req.user._id,
        date: { $gte: new Date(startDate), $lte: new Date(endDate) }
    }).sort({ date: 1 });

    // Group by date
    const dailyData = {};

    workouts.forEach(workout => {
        const dateKey = workout.date.toISOString().split('T')[0];
        if (!dailyData[dateKey]) {
            dailyData[dateKey] = { date: dateKey, workouts: [], meals: [], caloriesBurned: 0, caloriesConsumed: 0 };
        }
        dailyData[dateKey].workouts.push(workout);
        dailyData[dateKey].caloriesBurned += workout.caloriesBurned;
    });

    meals.forEach(meal => {
        const dateKey = meal.date.toISOString().split('T')[0];
        if (!dailyData[dateKey]) {
            dailyData[dateKey] = { date: dateKey, workouts: [], meals: [], caloriesBurned: 0, caloriesConsumed: 0 };
        }
        dailyData[dateKey].meals.push(meal);
        dailyData[dateKey].caloriesConsumed += meal.totalCalories;
    });

    const result = Object.values(dailyData).map(day => ({
        date: day.date,
        workoutCount: day.workouts.length,
        mealCount: day.meals.length,
        caloriesBurned: day.caloriesBurned,
        caloriesConsumed: day.caloriesConsumed,
        netCalories: day.caloriesConsumed - day.caloriesBurned
    }));

    res.status(200).json(result);
});

module.exports = {
    getWeeklyWorkoutStats,
    getWeeklyNutritionStats,
    getProgressSummary,
    getDailyBreakdown
};