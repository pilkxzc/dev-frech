const express = require('express');
const { body, param, query } = require('express-validator');
const {
    getProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
    getUserProjects,
    getPopularProjects,
    getRecentProjects,
    getRelatedProjects,
    downloadProject
} = require('../controllers/projectController');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/projects
// @desc    Get all projects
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
    query('category')
        .optional()
        .isIn(['web', 'mobile', 'desktop', 'scripts', 'libraries', 'games'])
        .withMessage('Невірна категорія'),
    query('sortBy')
        .optional()
        .isIn(['createdAt', 'rating', 'price', 'downloads', 'name'])
        .withMessage('Невірне поле сортування'),
    query('sortOrder')
        .optional()
        .isIn(['asc', 'desc'])
        .withMessage('Невірний порядок сортування')
], optionalAuth, getProjects);

// @route   GET /api/projects/popular
// @desc    Get popular projects
// @access  Public
router.get('/popular', [
    query('limit')
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage('Ліміт повинен бути від 1 до 50')
], getPopularProjects);

// @route   GET /api/projects/recent
// @desc    Get recent projects
// @access  Public
router.get('/recent', [
    query('limit')
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage('Ліміт повинен бути від 1 до 50')
], getRecentProjects);

// @route   GET /api/projects/user/:userId
// @desc    Get user projects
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
], getUserProjects);

// @route   GET /api/projects/:id
// @desc    Get single project
// @access  Public
router.get('/:id', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID проекту')
], getProject);

// @route   GET /api/projects/:id/related
// @desc    Get related projects
// @access  Public
router.get('/:id/related', [
    param('id')
        .isMongoId()
        .withMessage('Невірний ID проекту')
], getRelatedProjects);

// @route   GET /api/projects/:id/download
// @desc    Download project
// @access  Private
router.get('/:id/download', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID проекту')
], downloadProject);

// @route   POST /api/projects
// @desc    Create new project
// @access  Private
router.post('/', [
    auth,
    body('name')
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage('Назва повинна містити від 3 до 100 символів'),
    body('description')
        .trim()
        .isLength({ min: 10, max: 2000 })
        .withMessage('Опис повинен містити від 10 до 2000 символів'),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Ціна не може бути від\'ємною'),
    body('category')
        .isIn(['web', 'mobile', 'desktop', 'scripts', 'libraries', 'games'])
        .withMessage('Невірна категорія'),
    body('language')
        .trim()
        .notEmpty()
        .withMessage('Мова програмування обов\'язкова'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Теги повинні бути масивом'),
    body('version')
        .optional()
        .matches(/^\d+\.\d+\.\d+$/)
        .withMessage('Версія повинна бути у форматі x.y.z'),
    body('license')
        .optional()
        .isIn(['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause', 'ISC', 'Proprietary'])
        .withMessage('Невірна ліцензія')
], createProject);

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private
router.put('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID проекту'),
    body('name')
        .optional()
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage('Назва повинна містити від 3 до 100 символів'),
    body('description')
        .optional()
        .trim()
        .isLength({ min: 10, max: 2000 })
        .withMessage('Опис повинен містити від 10 до 2000 символів'),
    body('price')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Ціна не може бути від\'ємною'),
    body('category')
        .optional()
        .isIn(['web', 'mobile', 'desktop', 'scripts', 'libraries', 'games'])
        .withMessage('Невірна категорія'),
    body('language')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Мова програмування не може бути порожньою'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Теги повинні бути масивом'),
    body('version')
        .optional()
        .matches(/^\d+\.\d+\.\d+$/)
        .withMessage('Версія повинна бути у форматі x.y.z'),
    body('license')
        .optional()
        .isIn(['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause', 'ISC', 'Proprietary'])
        .withMessage('Невірна ліцензія')
], updateProject);

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private
router.delete('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID проекту')
], deleteProject);

module.exports = router;
