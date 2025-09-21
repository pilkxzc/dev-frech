const express = require('express');
const { body, param, query } = require('express-validator');
const {
    getDashboard,
    getUsers,
    getUser,
    updateUser,
    deleteUser,
    getProjects,
    getProject,
    updateProject,
    deleteProject,
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
    getReports,
    getReport,
    processReport,
    getStatistics
} = require('../controllers/adminController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All admin routes require admin role
router.use(auth, requireRole(['admin']));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard
// @access  Private (Admin)
router.get('/dashboard', getDashboard);

// @route   GET /api/admin/statistics
// @desc    Get platform statistics
// @access  Private (Admin)
router.get('/statistics', getStatistics);

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin)
router.get('/users', [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100'),
    query('search')
        .optional()
        .isString()
        .withMessage('Пошуковий запит повинен бути рядком')
], getUsers);

// @route   GET /api/admin/users/:id
// @desc    Get single user
// @access  Private (Admin)
router.get('/users/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID користувача')
], getUser);

// @route   PUT /api/admin/users/:id
// @desc    Update user
// @access  Private (Admin)
router.put('/users/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID користувача'),
    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive повинен бути булевим значенням'),
    body('userType')
        .optional()
        .isIn(['buyer', 'seller', 'both', 'admin'])
        .withMessage('Невірний тип користувача')
], updateUser);

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
// @access  Private (Admin)
router.delete('/users/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID користувача')
], deleteUser);

// @route   GET /api/admin/projects
// @desc    Get all projects
// @access  Private (Admin)
router.get('/projects', [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100'),
    query('status')
        .optional()
        .isIn(['draft', 'pending', 'approved', 'rejected', 'suspended'])
        .withMessage('Невірний статус проекту')
], getProjects);

// @route   GET /api/admin/projects/:id
// @desc    Get single project
// @access  Private (Admin)
router.get('/projects/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID проекту')
], getProject);

// @route   PUT /api/admin/projects/:id
// @desc    Update project
// @access  Private (Admin)
router.put('/projects/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID проекту'),
    body('status')
        .optional()
        .isIn(['draft', 'pending', 'approved', 'rejected', 'suspended'])
        .withMessage('Невірний статус проекту'),
    body('isPublic')
        .optional()
        .isBoolean()
        .withMessage('isPublic повинен бути булевим значенням')
], updateProject);

// @route   DELETE /api/admin/projects/:id
// @desc    Delete project
// @access  Private (Admin)
router.delete('/projects/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID проекту')
], deleteProject);

// @route   GET /api/admin/categories
// @desc    Get all categories
// @access  Private (Admin)
router.get('/categories', getCategories);

// @route   GET /api/admin/categories/:id
// @desc    Get single category
// @access  Private (Admin)
router.get('/categories/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID категорії')
], getCategory);

// @route   POST /api/admin/categories
// @desc    Create new category
// @access  Private (Admin)
router.post('/categories', [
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

// @route   PUT /api/admin/categories/:id
// @desc    Update category
// @access  Private (Admin)
router.put('/categories/:id', [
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

// @route   DELETE /api/admin/categories/:id
// @desc    Delete category
// @access  Private (Admin)
router.delete('/categories/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID категорії')
], deleteCategory);

// @route   GET /api/admin/reports
// @desc    Get all reports
// @access  Private (Admin)
router.get('/reports', [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Сторінка повинна бути позитивним числом'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Ліміт повинен бути від 1 до 100'),
    query('status')
        .optional()
        .isIn(['pending', 'reviewed', 'resolved', 'dismissed'])
        .withMessage('Невірний статус звіту')
], getReports);

// @route   GET /api/admin/reports/:id
// @desc    Get single report
// @access  Private (Admin)
router.get('/reports/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID звіту')
], getReport);

// @route   PUT /api/admin/reports/:id
// @desc    Process report
// @access  Private (Admin)
router.put('/reports/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID звіту'),
    body('status')
        .isIn(['reviewed', 'resolved', 'dismissed'])
        .withMessage('Невірний статус звіту'),
    body('notes')
        .optional()
        .isString()
        .withMessage('Примітки повинні бути рядком')
], processReport);

module.exports = router;
