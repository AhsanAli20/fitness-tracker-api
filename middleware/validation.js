const Joi = require('joi');

// Validation schemas
const schemas = {
    signup: Joi.object({
        name: Joi.string().min(3).max(50).required().messages({
            'string.min': 'Name must be at least 3 characters long',
            'string.max': 'Name cannot exceed 50 characters',
            'any.required': 'Name is required'
        }),
        email: Joi.string().email().required().messages({
            'string.email': 'Please provide a valid email',
            'any.required': 'Email is required'
        }),
        password: Joi.string().min(6).required().messages({
            'string.min': 'Password must be at least 6 characters long',
            'any.required': 'Password is required'
        }),
        role: Joi.string().valid('user', 'trainer').messages({
            'any.only': 'Role must be either user or trainer'
        })
    }),

    login: Joi.object({
        email: Joi.string().email().required().messages({
            'string.email': 'Please provide a valid email',
            'any.required': 'Email is required'
        }),
        password: Joi.string().required().messages({
            'any.required': 'Password is required'
        })
    }),

    workout: Joi.object({
        type: Joi.string().valid('Cardio', 'Strength', 'Yoga', 'HIIT', 'Other').required().messages({
            'any.only': 'Type must be one of: Cardio, Strength, Yoga, HIIT, Other',
            'any.required': 'Workout type is required'
        }),
        duration: Joi.number().positive().required().messages({
            'number.positive': 'Duration must be a positive number',
            'any.required': 'Duration is required'
        }),
        caloriesBurned: Joi.number().positive().required().messages({
            'number.positive': 'Calories burned must be a positive number',
            'any.required': 'Calories burned is required'
        }),
        date: Joi.date().messages({
            'date.base': 'Please provide a valid date'
        })
    }),

    meal: Joi.object({
        foodItems: Joi.array().items(
            Joi.object({
                name: Joi.string().required().messages({
                    'any.required': 'Food item name is required'
                }),
                calories: Joi.number().positive().required().messages({
                    'number.positive': 'Calories must be a positive number',
                    'any.required': 'Calories are required'
                }),
                protein: Joi.number().min(0),
                carbs: Joi.number().min(0),
                fats: Joi.number().min(0)
            })
        ).min(1).required().messages({
            'array.min': 'At least one food item is required',
            'any.required': 'Food items are required'
        }),
        date: Joi.date().messages({
            'date.base': 'Please provide a valid date'
        })
    })
};

// Validation middleware
const validate = (schemaName) => {
    return (req, res, next) => {
        const schema = schemas[schemaName];
        
        if (!schema) {
            return res.status(500).json({ message: 'Validation schema not found' });
        }

        const { error } = schema.validate(req.body, { abortEarly: false });

        if (error) {
            const errors = error.details.map(detail => detail.message);
            return res.status(400).json({ 
                message: 'Validation failed',
                errors 
            });
        }

        next();
    };
};

module.exports = { validate };