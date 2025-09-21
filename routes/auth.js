const express = require('express');
const { body } = require('express-validator');
const {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    logout,
    deleteAccount
} = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', [
    body('name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Ім\'я повинно містити від 2 до 50 символів'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Введіть валідний email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Пароль повинен містити мінімум 6 символів'),
    body('userType')
        .optional()
        .isIn(['buyer', 'seller', 'both'])
        .withMessage('Невірний тип користувача')
], register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Введіть валідний email'),
    body('password')
        .notEmpty()
        .withMessage('Пароль обов\'язковий')
], login);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, getMe);

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
    auth,
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Ім\'я повинно містити від 2 до 50 символів'),
    body('bio')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Біографія не може перевищувати 500 символів'),
    body('location')
        .optional()
        .isLength({ max: 100 })
        .withMessage('Місцезнаходження не може перевищувати 100 символів'),
    body('website')
        .optional()
        .isURL()
        .withMessage('Введіть валідний URL'),
    body('skills')
        .optional()
        .isArray()
        .withMessage('Навички повинні бути масивом')
], updateProfile);

// @route   PUT /api/auth/password
// @desc    Change password
// @access  Private
router.put('/password', [
    auth,
    body('currentPassword')
        .notEmpty()
        .withMessage('Поточний пароль обов\'язковий'),
    body('newPassword')
        .isLength({ min: 6 })
        .withMessage('Новий пароль повинен містити мінімум 6 символів')
], changePassword);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', auth, logout);

// @route   DELETE /api/auth/account
// @desc    Delete user account
// @access  Private
router.delete('/account', [
    auth,
    body('password')
        .notEmpty()
        .withMessage('Пароль обов\'язковий для підтвердження')
], deleteAccount);

module.exports = router;
