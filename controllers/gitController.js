const { validationResult } = require('express-validator');
const Project = require('../models/Project');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const util = require('util');

const execAsync = util.promisify(exec);

// @desc    Clone repository
// @route   POST /api/git/clone
// @access  Private
const cloneRepository = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { url, branch = 'main', projectId } = req.body;

        // Check if project exists and user is the author
        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдений'
            });
        }

        if (project.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для клонування репозиторію'
            });
        }

        // Create project directory
        const projectDir = path.join(__dirname, '../repositories', projectId);
        if (!fs.existsSync(projectDir)) {
            fs.mkdirSync(projectDir, { recursive: true });
        }

        // Clone repository
        const cloneCommand = `git clone -b ${branch} ${url} ${projectDir}`;
        
        try {
            await execAsync(cloneCommand);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: 'Помилка клонування репозиторію: ' + error.message
            });
        }

        // Update project with Git information
        project.gitIntegration = {
            url: url,
            branch: branch,
            lastSync: new Date(),
            provider: detectProvider(url)
        };

        await project.save();

        res.json({
            success: true,
            message: 'Репозиторій успішно клоновано',
            data: {
                projectId: projectId,
                url: url,
                branch: branch,
                lastSync: project.gitIntegration.lastSync
            }
        });
    } catch (error) {
        console.error('Clone repository error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при клонуванні репозиторію'
        });
    }
};

// @desc    Sync repository
// @route   POST /api/git/sync/:projectId
// @access  Private
const syncRepository = async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдений'
            });
        }

        if (project.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для синхронізації репозиторію'
            });
        }

        if (!project.gitIntegration || !project.gitIntegration.url) {
            return res.status(400).json({
                success: false,
                message: 'Git репозиторій не налаштовано'
            });
        }

        const projectDir = path.join(__dirname, '../repositories', req.params.projectId);
        
        if (!fs.existsSync(projectDir)) {
            return res.status(400).json({
                success: false,
                message: 'Репозиторій не клоновано'
            });
        }

        // Pull latest changes
        const pullCommand = `cd ${projectDir} && git pull origin ${project.gitIntegration.branch}`;
        
        try {
            await execAsync(pullCommand);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: 'Помилка синхронізації: ' + error.message
            });
        }

        // Update last sync time
        project.gitIntegration.lastSync = new Date();
        await project.save();

        res.json({
            success: true,
            message: 'Репозиторій успішно синхронізовано',
            data: {
                lastSync: project.gitIntegration.lastSync
            }
        });
    } catch (error) {
        console.error('Sync repository error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при синхронізації репозиторію'
        });
    }
};

// @desc    Get repository information
// @route   GET /api/git/info
// @access  Private
const getRepositoryInfo = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { url } = req.body;

        // Mock repository info - in real app, this would call Git API
        const repoInfo = {
            name: extractRepoName(url),
            description: 'Опис репозиторію',
            stars: Math.floor(Math.random() * 1000),
            forks: Math.floor(Math.random() * 100),
            language: 'JavaScript',
            lastUpdate: new Date().toISOString(),
            size: Math.floor(Math.random() * 50) + 10 + ' MB',
            license: 'MIT',
            topics: ['web', 'framework', 'javascript']
        };

        res.json({
            success: true,
            data: { repository: repoInfo }
        });
    } catch (error) {
        console.error('Get repository info error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні інформації репозиторію'
        });
    }
};

// @desc    Get repository branches
// @route   GET /api/git/branches
// @access  Private
const getRepositoryBranches = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { url } = req.body;

        // Mock branches - in real app, this would call Git API
        const branches = [
            { name: 'main', isDefault: true, lastCommit: new Date().toISOString() },
            { name: 'develop', isDefault: false, lastCommit: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
            { name: 'feature/new-feature', isDefault: false, lastCommit: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
        ];

        res.json({
            success: true,
            data: { branches }
        });
    } catch (error) {
        console.error('Get repository branches error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні гілок репозиторію'
        });
    }
};

// @desc    Get repository commits
// @route   GET /api/git/commits
// @access  Private
const getRepositoryCommits = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { url, branch = 'main' } = req.body;

        // Mock commits - in real app, this would call Git API
        const commits = [
            {
                hash: 'abc123def456',
                message: 'Initial commit',
                author: 'Developer',
                date: new Date().toISOString()
            },
            {
                hash: 'def456ghi789',
                message: 'Add new feature',
                author: 'Developer',
                date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
            }
        ];

        res.json({
            success: true,
            data: { commits }
        });
    } catch (error) {
        console.error('Get repository commits error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні комітів репозиторію'
        });
    }
};

// @desc    Get repository files
// @route   GET /api/git/files
// @access  Private
const getRepositoryFiles = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { url, branch = 'main' } = req.body;

        // Mock files - in real app, this would call Git API
        const files = [
            {
                name: 'package.json',
                type: 'file',
                size: 1024,
                path: 'package.json'
            },
            {
                name: 'src',
                type: 'directory',
                size: 0,
                path: 'src'
            },
            {
                name: 'README.md',
                type: 'file',
                size: 2048,
                path: 'README.md'
            }
        ];

        res.json({
            success: true,
            data: { files }
        });
    } catch (error) {
        console.error('Get repository files error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні файлів репозиторію'
        });
    }
};

// Helper functions
const detectProvider = (url) => {
    if (url.includes('github.com')) return 'github';
    if (url.includes('gitlab.com')) return 'gitlab';
    if (url.includes('bitbucket.org')) return 'bitbucket';
    return 'unknown';
};

const extractRepoName = (url) => {
    const match = url.match(/\/([^\/]+)\/([^\/]+?)(?:\.git)?$/);
    if (match) {
        return `${match[1]}/${match[2]}`;
    }
    return 'Unknown Repository';
};

module.exports = {
    cloneRepository,
    syncRepository,
    getRepositoryInfo,
    getRepositoryBranches,
    getRepositoryCommits,
    getRepositoryFiles
};
