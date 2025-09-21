const express = require('express');
const { body, param, query } = require('express-validator');
const {
    getReviews,
    getReview,
    createReview,
    updateReview,
    deleteReview,
    getProjectReviews,
    getUserReviews,
    markHelpful,
    addResponse
} = require('../controllers/reviewController');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reviews
// @desc    Get all reviews
// @access  Public
router.get('/', [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100'),
    query('project')
        .optional()
        .isMongoId()
        .withMessage('Невірний ID проекту'),
    query('author')
        .optional()
        .isMongoId()
        .withMessage('Невірний ID автора'),
    query('rating')
        .optional()
        .isInt({ min: 1, max: 5 })
        .withMessage('Рейтинг повинен бути від 1 до 5')
], optionalAuth, getReviews);

// @route   GET /api/reviews/project/:projectId
// @desc    Get project reviews
// @access  Public
router.get('/project/:projectId', [
    param('projectId')
        .isMongoId()
        .withMessage('Невірний ID проекту'),
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100')
], getProjectReviews);

// @route   GET /api/reviews/user/:userId
// @desc    Get user reviews
// @access  Public
router.get('/user/:userId', [
    param('userId')
        .isMongoId()
        .withMessage('Невірний ID користувача'),
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100')
], getUserReviews);

// @route   GET /api/reviews/:id
// @desc    Get single review
// @access  Public
router.get('/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID відгуку')
], getReview);

// @route   POST /api/reviews
// @desc    Create new review
// @access  Private
router.post('/', [
    auth,
    body('project')
        .isMongoId()
        .withMessage('Невірний ID проекту'),
    body('rating')
        .isInt({ min: 1, max: 5 })
        .withMessage('Рейтинг повинен бути від 1 до 5'),
    body('title')
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage('Заголовок повинен містити від 3 до 100 символів'),
    body('comment')
        .trim()
        .isLength({ min: 10, max: 1000 })
        .withMessage('Коментар повинен містити від 10 до 1000 символів')
], createReview);

// @route   PUT /api/reviews/:id
// @desc    Update review
// @access  Private
router.put('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID відгуку'),
    body('rating')
        .optional()
        .isInt({ min: 1, max: 5 })
        .withMessage('Рейтинг повинен бути від 1 до 5'),
    body('title')
        .optional()
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage('Заголовок повинен містити від 3 до 100 символів'),
    body('comment')
        .optional()
        .trim()
        .isLength({ min: 10, max: 1000 })
        .withMessage('Коментар повинен містити від 10 до 1000 символів')
], updateReview);

// @route   DELETE /api/reviews/:id
// @desc    Delete review
// @access  Private
router.delete('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID відгуку')
], deleteReview);

// @route   POST /api/reviews/:id/helpful
// @desc    Mark review as helpful
// @access  Private
router.post('/:id/helpful', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID відгуку')
], markHelpful);

// @route   POST /api/reviews/:id/response
// @desc    Add response to review
// @access  Private
router.post('/:id/response', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID відгуку'),
    body('text')
        .trim()
        .isLength({ min: 10, max: 500 })
        .withMessage('Відповідь повинна містити від 10 до 500 символів')
], addResponse);

module.exports = router;
