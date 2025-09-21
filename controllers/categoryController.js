const { validationResult } = require('express-validator');
const Category = require('../models/Category');
const Project = require('../models/Project');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
    try {
        const categories = await Category.getActiveCategories();

        res.json({
            success: true,
            data: { categories }
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні категорій'
        });
    }
};

// @desc    Get single category
// @route   GET /api/categories/:slug
// @access  Public
const getCategory = async (req, res) => {
    try {
        const category = await Category.getBySlug(req.params.slug);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Категорія не знайдена'
            });
        }

        res.json({
            success: true,
            data: { category }
        });
    } catch (error) {
        console.error('Get category error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні категорії'
        });
    }
};

// @desc    Create new category
// @route   POST /api/categories
// @access  Private (Admin)
const createCategory = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const category = await Category.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Категорія успішно створена',
            data: { category }
        });
    } catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при створенні категорії'
        });
    }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private (Admin)
const updateCategory = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Категорія не знайдена'
            });
        }

        res.json({
            success: true,
            message: 'Категорія успішно оновлена',
            data: { category }
        });
    } catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при оновленні категорії'
        });
    }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private (Admin)
const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Категорія не знайдена'
            });
        }

        // Check if category has projects
        const projectsCount = await Project.countDocuments({ category: category.slug });
        if (projectsCount > 0) {
            return res.status(400).json({
                success: false,
                message: 'Неможливо видалити категорію з проектами'
            });
        }

        await Category.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Категорія успішно видалена'
        });
    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при видаленні категорії'
        });
    }
};

// @desc    Get category statistics
// @route   GET /api/categories/:slug/stats
// @access  Public
const getCategoryStats = async (req, res) => {
    try {
        const category = await Category.getBySlug(req.params.slug);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Категорія не знайдена'
            });
        }

        // Update category stats
        await category.updateStats();

        // Get recent projects in this category
        const recentProjects = await Project.find({
            category: category.slug,
            status: 'approved',
            isPublic: true
        })
        .populate('author', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(5);

        res.json({
            success: true,
            data: {
                category,
                recentProjects
            }
        });
    } catch (error) {
        console.error('Get category stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні статистики категорії'
        });
    }
};

module.exports = {
    getCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryStats
};
