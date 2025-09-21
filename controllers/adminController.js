const { validationResult } = require('express-validator');
const User = require('../models/User');
const Project = require('../models/Project');
const Category = require('../models/Category');
const Purchase = require('../models/Purchase');
const Review = require('../models/Review');

// @desc    Get admin dashboard
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getDashboard = async (req, res) => {
    try {
        // Get platform statistics
        const stats = await getPlatformStatistics();

        // Get recent activities
        const recentActivities = await getRecentActivities();

        // Get pending items
        const pendingItems = await getPendingItems();

        res.json({
            success: true,
            data: {
                stats,
                recentActivities,
                pendingItems
            }
        });
    } catch (error) {
        console.error('Get dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні дашборду'
        });
    }
};

// @desc    Get platform statistics
// @route   GET /api/admin/statistics
// @access  Private (Admin)
const getStatistics = async (req, res) => {
    try {
        const stats = await getPlatformStatistics();

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        console.error('Get statistics error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні статистики'
        });
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 20, search } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        let query = {};
        if (search) {
            query = {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ]
            };
        }

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await User.countDocuments(query);

        res.json({
            success: true,
            data: {
                users,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні користувачів'
        });
    }
};

// @desc    Get single user
// @route   GET /api/admin/users/:id
// @access  Private (Admin)
const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Користувач не знайдений'
            });
        }

        res.json({
            success: true,
            data: { user }
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні користувача'
        });
    }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
const updateUser = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Користувач не знайдений'
            });
        }

        res.json({
            success: true,
            message: 'Користувач успішно оновлений',
            data: { user }
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при оновленні користувача'
        });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Користувач не знайдений'
            });
        }

        // Soft delete
        user.isActive = false;
        await user.save();

        res.json({
            success: true,
            message: 'Користувач успішно видалений'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при видаленні користувача'
        });
    }
};

// @desc    Get all projects
// @route   GET /api/admin/projects
// @access  Private (Admin)
const getProjects = async (req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        let query = {};
        if (status) {
            query.status = status;
        }

        const projects = await Project.find(query)
            .populate('author', 'name email')
            .sort({ createdAt: -1 })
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
// @route   GET /api/admin/projects/:id
// @access  Private (Admin)
const getProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('author', 'name email');

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдений'
            });
        }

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

// @desc    Update project
// @route   PUT /api/admin/projects/:id
// @access  Private (Admin)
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

        const project = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('author', 'name email');

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдений'
            });
        }

        res.json({
            success: true,
            message: 'Проект успішно оновлений',
            data: { project }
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
// @route   DELETE /api/admin/projects/:id
// @access  Private (Admin)
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдений'
            });
        }

        await Project.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Проект успішно видалений'
        });
    } catch (error) {
        console.error('Delete project error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при видаленні проекту'
        });
    }
};

// @desc    Get all categories
// @route   GET /api/admin/categories
// @access  Private (Admin)
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ order: 1, name: 1 });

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
// @route   GET /api/admin/categories/:id
// @access  Private (Admin)
const getCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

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
// @route   POST /api/admin/categories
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
// @route   PUT /api/admin/categories/:id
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
// @route   DELETE /api/admin/categories/:id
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

// @desc    Get all reports
// @route   GET /api/admin/reports
// @access  Private (Admin)
const getReports = async (req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        let query = {};
        if (status) {
            query.status = status;
        }

        // Mock reports - in real app, this would be a Report model
        const reports = [];
        const total = 0;

        res.json({
            success: true,
            data: {
                reports,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Get reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні звітів'
        });
    }
};

// @desc    Get single report
// @route   GET /api/admin/reports/:id
// @access  Private (Admin)
const getReport = async (req, res) => {
    try {
        // Mock report - in real app, this would be a Report model
        const report = null;

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Звіт не знайдений'
            });
        }

        res.json({
            success: true,
            data: { report }
        });
    } catch (error) {
        console.error('Get report error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні звіту'
        });
    }
};

// @desc    Process report
// @route   PUT /api/admin/reports/:id
// @access  Private (Admin)
const processReport = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        // Mock report processing - in real app, this would update a Report model
        res.json({
            success: true,
            message: 'Звіт успішно оброблено'
        });
    } catch (error) {
        console.error('Process report error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при обробці звіту'
        });
    }
};

// Helper functions
const getPlatformStatistics = async () => {
    const [
        totalUsers,
        totalProjects,
        totalPurchases,
        totalRevenue,
        pendingProjects,
        activeUsers
    ] = await Promise.all([
        User.countDocuments(),
        Project.countDocuments(),
        Purchase.countDocuments({ status: 'completed' }),
        Purchase.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]),
        Project.countDocuments({ status: 'pending' }),
        User.countDocuments({ isActive: true })
    ]);

    return {
        users: {
            total: totalUsers,
            active: activeUsers
        },
        projects: {
            total: totalProjects,
            pending: pendingProjects
        },
        purchases: {
            total: totalPurchases,
            revenue: totalRevenue[0]?.total || 0
        }
    };
};

const getRecentActivities = async () => {
    const recentUsers = await User.find()
        .select('name email createdAt')
        .sort({ createdAt: -1 })
        .limit(5);

    const recentProjects = await Project.find()
        .populate('author', 'name')
        .select('name author createdAt status')
        .sort({ createdAt: -1 })
        .limit(5);

    return {
        users: recentUsers,
        projects: recentProjects
    };
};

const getPendingItems = async () => {
    const pendingProjects = await Project.countDocuments({ status: 'pending' });
    const pendingReports = 0; // Mock - would be Report.countDocuments({ status: 'pending' })

    return {
        projects: pendingProjects,
        reports: pendingReports
    };
};

module.exports = {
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
};
