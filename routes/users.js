const express = require('express');
const { body, param, query } = require('express-validator');
const {
    getUsers,
    getUser,
    updateUser,
    deleteUser,
    getUserStats,
    searchUsers
} = require('../controllers/userController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users
// @access  Private (Admin)
router.get('/', [
    auth,
    requireRole(['admin']),
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100')
], getUsers);

// @route   GET /api/users/search
// @desc    Search users
// @access  Public
router.get('/search', [
    query('q')
        .notEmpty()
        .withMessage('Пошуковий запит обов\'язковий'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage('Ліміт повинен бути від 1 до 50')
], searchUsers);

// @route   GET /api/users/:id
// @desc    Get single user
// @access  Public
router.get('/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID користувача')
], getUser);

// @route   GET /api/users/:id/stats
// @desc    Get user statistics
// @access  Public
router.get('/:id/stats', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID користувача')
], getUserStats);

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private
router.put('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID користувача'),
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
        .withMessage('Навички повинні бути масивом'),
    body('socialLinks')
        .optional()
        .isObject()
        .withMessage('Соціальні посилання повинні бути об\'єктом')
], updateUser);

// @route   DELETE /api/users/:id
// @desc    Delete user
// @access  Private (Admin)
router.delete('/:id', [
    auth,
    requireRole(['admin']),
    param('id')
        .isMongoId()
        .withMessage('Невірний ID користувача')
], deleteUser);

module.exports = router;
