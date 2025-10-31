const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');

// Test database connection
beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitness-tracker-test');
});

afterAll(async () => {
    await User.deleteMany({});
    await mongoose.connection.close();
});

describe('Auth Endpoints', () => {
    describe('POST /api/auth/signup', () => {
        it('should create a new user with valid data', async () => {
            const res = await request(app)
                .post('/api/auth/signup')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    password: '123456',
                    role: 'user'
                });

            expect(res.statusCode).toBe(201);
            expect(res.body).toHaveProperty('token');
            expect(res.body.email).toBe('test@example.com');
        });

        it('should fail with invalid email', async () => {
            const res = await request(app)
                .post('/api/auth/signup')
                .send({
                    name: 'Test User',
                    email: 'invalidemail',
                    password: '123456'
                });

            expect(res.statusCode).toBe(400);
            expect(res.body).toHaveProperty('errors');
        });

        it('should fail with short password', async () => {
            const res = await request(app)
                .post('/api/auth/signup')
                .send({
                    name: 'Test User',
                    email: 'test2@example.com',
                    password: '123'
                });

            expect(res.statusCode).toBe(400);
            expect(res.body.errors).toContain('Password must be at least 6 characters long');
        });

        it('should fail with missing fields', async () => {
            const res = await request(app)
                .post('/api/auth/signup')
                .send({
                    email: 'test3@example.com'
                });

            expect(res.statusCode).toBe(400);
        });
    });

    describe('POST /api/auth/login', () => {
        beforeAll(async () => {
            await request(app)
                .post('/api/auth/signup')
                .send({
                    name: 'Login Test',
                    email: 'login@example.com',
                    password: '123456'
                });
        });

        it('should login with valid credentials', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                    password: '123456'
                });

            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('token');
        });

        it('should fail with wrong password', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                    password: 'wrongpassword'
                });

            expect(res.statusCode).toBe(400);
            expect(res.body.message).toBe('Invalid credentials');
        });
    });
});