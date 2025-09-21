const { validationResult } = require('express-validator');
const Project = require('../models/Project');
const User = require('../models/User');
const Review = require('../models/Review');
const Purchase = require('../models/Purchase');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Public
const getProjects = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 12,
            search,
            category,
            language,
            priceMin,
            priceMax,
            ratingMin,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        const query = {
            status: 'approved',
            isPublic: true
        };

        // Add search query
        if (search) {
            query.$text = { $search: search };
        }

        // Add filters
        if (category) {
            query.category = category;
        }

        if (language) {
            query.language = { $in: language.split(',') };
        }

        if (priceMin !== undefined || priceMax !== undefined) {
            query.price = {};
            if (priceMin !== undefined) query.price.$gte = parseFloat(priceMin);
            if (priceMax !== undefined) query.price.$lte = parseFloat(priceMax);
        }

        if (ratingMin !== undefined) {
            query['stats.rating.average'] = { $gte: parseFloat(ratingMin) };
        }

        // Sort options
        const sortOptions = {};
        if (sortBy === 'rating') {
            sortOptions['stats.rating.average'] = sortOrder === 'desc' ? -1 : 1;
        } else if (sortBy === 'price') {
            sortOptions.price = sortOrder === 'desc' ? -1 : 1;
        } else if (sortBy === 'downloads') {
            sortOptions['stats.downloads'] = sortOrder === 'desc' ? -1 : 1;
        } else {
            sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const projects = await Project.find(query)
            .populate('author', 'name avatar stats')
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Project.countDocuments(query);

        res.json({
            success: true,
            data: {
                projects,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Get projects error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні проектів'
        });
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Public
const getProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('author', 'name avatar bio stats socialLinks');

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдено'
            });
        }

        // Increment views
        await project.incrementViews();

        res.json({
            success: true,
            data: { project }
        });
    } catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні проекту'
        });
    }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const projectData = {
            ...req.body,
            author: req.user._id
        };

        const project = await Project.create(projectData);

        // Update user stats
        await User.findByIdAndUpdate(req.user._id, {
            $inc: { 'stats.projectsCount': 1 }
        });

        res.status(201).json({
            success: true,
            message: 'Проект успішно створено',
            data: { project }
        });
    } catch (error) {
        console.error('Create project error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при створенні проекту'
        });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдено'
            });
        }

        // Check if user is the author
        if (project.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для редагування цього проекту'
            });
        }

        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Проект успішно оновлено',
            data: { project: updatedProject }
        });
    } catch (error) {
        console.error('Update project error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при оновленні проекту'
        });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдено'
            });
        }

        // Check if user is the author
        if (project.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для видалення цього проекту'
            });
        }

        await Project.findByIdAndDelete(req.params.id);

        // Update user stats
        await User.findByIdAndUpdate(req.user._id, {
            $inc: { 'stats.projectsCount': -1 }
        });

        res.json({
            success: true,
            message: 'Проект успішно видалено'
        });
    } catch (error) {
        console.error('Delete project error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при видаленні проекту'
        });
    }
};

// @desc    Get user projects
// @route   GET /api/projects/user/:userId
// @access  Public
const getUserProjects = async (req, res) => {
    try {
        const { page = 1, limit = 12 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const projects = await Project.find({ author: req.params.userId })
            .populate('author', 'name avatar')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Project.countDocuments({ author: req.params.userId });

        res.json({
            success: true,
            data: {
                projects,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Get user projects error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні проектів користувача'
        });
    }
};

// @desc    Get popular projects
// @route   GET /api/projects/popular
// @access  Public
const getPopularProjects = async (req, res) => {
    try {
        const { limit = 10 } = req.query;

        const projects = await Project.getPopularProjects(parseInt(limit));

        res.json({
            success: true,
            data: { projects }
        });
    } catch (error) {
        console.error('Get popular projects error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні популярних проектів'
        });
    }
};

// @desc    Get recent projects
// @route   GET /api/projects/recent
// @access  Public
const getRecentProjects = async (req, res) => {
    try {
        const { limit = 10 } = req.query;

        const projects = await Project.getRecentProjects(parseInt(limit));

        res.json({
            success: true,
            data: { projects }
        });
    } catch (error) {
        console.error('Get recent projects error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні останніх проектів'
        });
    }
};

// @desc    Get related projects
// @route   GET /api/projects/:id/related
// @access  Public
const getRelatedProjects = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдено'
            });
        }

        const relatedProjects = await Project.find({
            _id: { $ne: project._id },
            category: project.category,
            status: 'approved',
            isPublic: true
        })
        .populate('author', 'name avatar')
        .limit(6)
        .sort({ 'stats.rating.average': -1 });

        res.json({
            success: true,
            data: { projects: relatedProjects }
        });
    } catch (error) {
        console.error('Get related projects error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні схожих проектів'
        });
    }
};

// @desc    Download project
// @route   GET /api/projects/:id/download
// @access  Private
const downloadProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдено'
            });
        }

        // Check if user has purchased this project
        const purchase = await Purchase.findOne({
            buyer: req.user._id,
            project: project._id,
            status: 'completed'
        });

        if (!purchase && project.price > 0) {
            return res.status(403).json({
                success: false,
                message: 'Необхідно придбати проект для завантаження'
            });
        }

        // Increment download count
        await project.incrementDownloads();

        // Update purchase download count if exists
        if (purchase) {
            await purchase.incrementDownload();
        }

        res.json({
            success: true,
            message: 'Завантаження розпочато',
            data: {
                downloadUrl: project.files.main?.url,
                filename: project.files.main?.filename
            }
        });
    } catch (error) {
        console.error('Download project error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при завантаженні проекту'
        });
    }
};

module.exports = {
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
};
