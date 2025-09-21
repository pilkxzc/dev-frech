const express = require('express');
const { body, param } = require('express-validator');
const {
    cloneRepository,
    syncRepository,
    getRepositoryInfo,
    getRepositoryBranches,
    getRepositoryCommits,
    getRepositoryFiles
} = require('../controllers/gitController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/git/clone
// @desc    Clone repository
// @access  Private
router.post('/clone', [
    auth,
    body('url')
        .isURL()
        .withMessage('Введіть валідний URL репозиторію'),
    body('branch')
        .optional()
        .isString()
        .withMessage('Назва гілки повинна бути рядком'),
    body('projectId')
        .isMongoId()
        .withMessage('Невірний ID проекту')
], cloneRepository);

// @route   POST /api/git/sync/:projectId
// @desc    Sync repository
// @access  Private
router.post('/sync/:projectId', [
    auth,
    param('projectId')
        .isMongoId()
        .withMessage('Невірний ID проекту')
], syncRepository);

// @route   GET /api/git/info
// @desc    Get repository information
// @access  Private
router.get('/info', [
    auth,
    body('url')
        .isURL()
        .withMessage('Введіть валідний URL репозиторію')
], getRepositoryInfo);

// @route   GET /api/git/branches
// @desc    Get repository branches
// @access  Private
router.get('/branches', [
    auth,
    body('url')
        .isURL()
        .withMessage('Введіть валідний URL репозиторію')
], getRepositoryBranches);

// @route   GET /api/git/commits
// @desc    Get repository commits
// @access  Private
router.get('/commits', [
    auth,
    body('url')
        .isURL()
        .withMessage('Введіть валідний URL репозиторію'),
    body('branch')
        .optional()
        .isString()
        .withMessage('Назва гілки повинна бути рядком')
], getRepositoryCommits);

// @route   GET /api/git/files
// @desc    Get repository files
// @access  Private
router.get('/files', [
    auth,
    body('url')
        .isURL()
        .withMessage('Введіть валідний URL репозиторію'),
    body('branch')
        .optional()
        .isString()
        .withMessage('Назва гілки повинна бути рядком')
], getRepositoryFiles);

module.exports = router;
