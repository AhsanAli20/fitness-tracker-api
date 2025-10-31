const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Workout = require('../models/Workout');

let token;
let userId;

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitness-tracker-test');
    
    // Create test user and get token
    const res = await request(app)
        .post('/api/auth/signup')
        .send({
            name: 'Workout Test User',
            email: 'workout@example.com',
            password: '123456'
        });
    
    token = res.body.token;
    userId = res.body._id;
});

afterAll(async () => {
    await Workout.deleteMany({});
    await User.deleteMany({});
    await mongoose.connection.close();
});

describe('Workout Endpoints', () => {
    describe('POST /api/workouts', () => {
        it('should create a workout with valid data', async () => {
            const res = await request(app)
                .post('/api/workouts')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    type: 'Cardio',
                    duration: 30,
                    caloriesBurned: 250,
                    date: '2025-10-31'
                });

            expect(res.statusCode).toBe(201);
            expect(res.body.type).toBe('Cardio');
            expect(res.body.duration).toBe(30);
        });

        it('should fail without auth token', async () => {
            const res = await request(app)
                .post('/api/workouts')
                .send({
                    type: 'Cardio',
                    duration: 30,
                    caloriesBurned: 250
                });

            expect(res.statusCode).toBe(401);
        });

        it('should fail with invalid workout type', async () => {
            const res = await request(app)
                .post('/api/workouts')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    type: 'InvalidType',
                    duration: 30,
                    caloriesBurned: 250
                });

            expect(res.statusCode).toBe(400);
        });

        it('should fail with negative duration', async () => {
            const res = await request(app)
                .post('/api/workouts')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    type: 'Cardio',
                    duration: -10,
                    caloriesBurned: 250
                });

            expect(res.statusCode).toBe(400);
        });
    });

    describe('GET /api/workouts', () => {
        it('should get all workouts for authenticated user', async () => {
            const res = await request(app)
                .get('/api/workouts')
                .set('Authorization', `Bearer ${token}`);

            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });
    });
});