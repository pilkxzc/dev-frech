const express = require('express');
const { body, param, query } = require('express-validator');
const {
    getPurchases,
    getPurchase,
    createPurchase,
    updatePurchase,
    getUserPurchases,
    getUserSales,
    getSalesStats,
    requestRefund,
    processRefund
} = require('../controllers/purchaseController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/purchases
// @desc    Get all purchases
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
], getPurchases);

// @route   GET /api/purchases/user
// @desc    Get user purchases
// @access  Private
router.get('/user', [
    auth,
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100')
], getUserPurchases);

// @route   GET /api/purchases/sales
// @desc    Get user sales
// @access  Private
router.get('/sales', [
    auth,
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100')
], getUserSales);

// @route   GET /api/purchases/sales/stats
// @desc    Get sales statistics
// @access  Private
router.get('/sales/stats', [
    auth,
    query('period')
        .optional()
        .isIn(['day', 'week', 'month', 'year'])
        .withMessage('Невірний період')
], getSalesStats);

// @route   GET /api/purchases/:id
// @desc    Get single purchase
// @access  Private
router.get('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID покупки')
], getPurchase);

// @route   POST /api/purchases
// @desc    Create new purchase
// @access  Private
router.post('/', [
    auth,
    body('project')
        .isMongoId()
        .withMessage('Невірний ID проекту'),
    body('paymentMethod')
        .isIn(['stripe', 'paypal', 'crypto', 'bank_transfer'])
        .withMessage('Невірний метод оплати'),
    body('paymentId')
        .notEmpty()
        .withMessage('ID платежу обов\'язковий'),
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Сума не може бути від\'ємною'),
    body('currency')
        .optional()
        .isIn(['USD', 'EUR', 'UAH'])
        .withMessage('Невірна валюта'),
    body('license')
        .optional()
        .isIn(['single_use', 'commercial', 'extended'])
        .withMessage('Невірна ліцензія')
], createPurchase);

// @route   PUT /api/purchases/:id
// @desc    Update purchase
// @access  Private
router.put('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID покупки'),
    body('status')
        .optional()
        .isIn(['pending', 'completed', 'cancelled', 'refunded'])
        .withMessage('Невірний статус')
], updatePurchase);

// @route   POST /api/purchases/:id/refund
// @desc    Request refund
// @access  Private
router.post('/:id/refund', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID покупки'),
    body('reason')
        .trim()
        .isLength({ min: 10, max: 500 })
        .withMessage('Причина повернення повинна містити від 10 до 500 символів')
], requestRefund);

// @route   POST /api/purchases/:id/refund/process
// @desc    Process refund
// @access  Private (Admin)
router.post('/:id/refund/process', [
    auth,
    requireRole(['admin']),
    param('id')
        .isMongoId()
        .withMessage('Невірний ID покупки')
], processRefund);

module.exports = router;
