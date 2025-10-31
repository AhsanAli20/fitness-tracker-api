const express = require('express');
const { signup, login, logout } = require('../controllers/authController');
const { validate } = require('../middleware/validation');
const router = express.Router();

router.post('/signup', validate('signup'), signup);
router.post('/login', validate('login'), login);
router.post('/logout', logout);

module.exports = router;