const mongoose = require('mongoose');

const FoodItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    calories: {
        type: Number,
        required: true,
    },
    protein: Number, // grams
    carbs: Number,   // grams
    fats: Number,    // grams
});

const MealSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    foodItems: [FoodItemSchema],
    totalCalories: {
        type: Number,
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
}, { 
    timestamps: true 
});

const Meal = mongoose.model('Meal', MealSchema);
module.exports = Meal;