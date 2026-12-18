const express = require('express');
const router = express.Router();

const {
    register,
    login,
    getDashboard,
    logout
} = require('../controllers/authController');

const verifyToken = require('../middleware/authMiddleware');

// Registration Route
router.post('/register', register);

// Login Route
router.post('/login', (req, res, next) => {
    console.log("LOGIN ROUTE HIT");
    next();
}, login);

// Protected Dashboard Route
router.get('/dashboard', verifyToken, getDashboard);
console.log("VERIFY TOKEN:", typeof verifyToken);
console.log("LOGOUT:", typeof logout);
router.post('/logout', (req, res, next) => {
    console.log("LOGOUT ROUTE HIT");
    next();
}, verifyToken, logout);

module.exports = router;