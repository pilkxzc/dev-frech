const express = require('express');
const { body, param } = require('express-validator');
const {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryStats
} = require('../controllers/categoryController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', getCategories);

// @route   GET /api/categories/:slug
// @desc    Get single category
// @access  Public
router.get('/:slug', [
    param('slug')
        .notEmpty()
        .withMessage('Slug категорії обов\'язковий')
], getCategory);

// @route   GET /api/categories/:slug/stats
// @desc    Get category statistics
// @access  Public
router.get('/:slug/stats', [
    param('slug')
        .notEmpty()
        .withMessage('Slug категорії обов\'язковий')
], getCategoryStats);

// @route   POST /api/categories
// @desc    Create new category
// @access  Private (Admin)
router.post('/', [
    auth,
    requireRole(['admin']),
    body('name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Назва повинна містити від 2 до 50 символів'),
    body('description')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Опис не може перевищувати 500 символів'),
    body('icon')
        .optional()
        .isString()
        .withMessage('Іконка повинна бути рядком'),
    body('color')
        .optional()
        .matches(/^#[0-9A-F]{6}$/i)
        .withMessage('Колір повинен бути у форматі HEX'),
    body('order')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Порядок повинен бути невід\'ємним числом')
], createCategory);

// @route   PUT /api/categories/:id
// @desc    Update category
// @access  Private (Admin)
router.put('/:id', [
    auth,
    requireRole(['admin']),
    param('id')
        .isMongoId()
        .withMessage('Невірний ID категорії'),
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Назва повинна містити від 2 до 50 символів'),
    body('description')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Опис не може перевищувати 500 символів'),
    body('icon')
        .optional()
        .isString()
        .withMessage('Іконка повинна бути рядком'),
    body('color')
        .optional()
        .matches(/^#[0-9A-F]{6}$/i)
        .withMessage('Колір повинен бути у форматі HEX'),
    body('order')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Порядок повинен бути невід\'ємним числом'),
    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive повинен бути булевим значенням')
], updateCategory);

// @route   DELETE /api/categories/:id
// @desc    Delete category
// @access  Private (Admin)
router.delete('/:id', [
    auth,
    requireRole(['admin']),
    param('id')
        .isMongoId()
        .withMessage('Невірний ID категорії')
], deleteCategory);

module.exports = router;
