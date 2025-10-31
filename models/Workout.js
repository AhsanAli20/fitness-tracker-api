const mongoose = require('mongoose');

const WorkoutSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    type: {
        type: String,
        required: [true, 'Please add a workout type'],
        enum: ['Cardio', 'Strength', 'Yoga', 'HIIT', 'Other'],
    },
    duration: {
        type: Number,
        required: [true, 'Please add workout duration in minutes'],
    },
    caloriesBurned: {
        type: Number,
        required: [true, 'Please add calories burned'],
    },
    date: {
        type: Date,
        default: Date.now,
    },
}, { 
    timestamps: true 
});

const Workout = mongoose.model('Workout', WorkoutSchema);
module.exports = Workout;