const { validationResult } = require('express-validator');
const User = require('../models/User');
const Project = require('../models/Project');
const Purchase = require('../models/Purchase');
const Review = require('../models/Review');

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await User.countDocuments();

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
// @route   GET /api/users/:id
// @access  Public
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
            data: { user: user.getPublicProfile() }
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
// @route   PUT /api/users/:id
// @access  Private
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

        // Check if user is updating their own profile or is admin
        if (req.user._id.toString() !== req.params.id && req.user.userType !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для оновлення цього профілю'
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Користувач не знайдений'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).select('-password');

        res.json({
            success: true,
            message: 'Профіль успішно оновлено',
            data: { user: updatedUser.getPublicProfile() }
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при оновленні профілю'
        });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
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

        // Soft delete - deactivate account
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

// @desc    Get user statistics
// @route   GET /api/users/:id/stats
// @access  Public
const getUserStats = async (req, res) => {
    try {
        const userId = req.params.id;

        // Get user projects
        const projects = await Project.find({ author: userId, isPublic: true });
        
        // Get user purchases
        const purchases = await Purchase.find({ buyer: userId, status: 'completed' });
        
        // Get user sales
        const sales = await Purchase.find({ seller: userId, status: 'completed' });
        
        // Get user reviews
        const reviews = await Review.find({ author: userId, isPublic: true });

        // Calculate statistics
        const stats = {
            projects: {
                total: projects.length,
                totalViews: projects.reduce((sum, p) => sum + p.stats.views, 0),
                totalDownloads: projects.reduce((sum, p) => sum + p.stats.downloads, 0),
                totalRevenue: projects.reduce((sum, p) => sum + p.stats.revenue, 0),
                averageRating: projects.length > 0 ? 
                    projects.reduce((sum, p) => sum + p.stats.rating.average, 0) / projects.length : 0
            },
            purchases: {
                total: purchases.length,
                totalSpent: purchases.reduce((sum, p) => sum + p.amount, 0)
            },
            sales: {
                total: sales.length,
                totalEarnings: sales.reduce((sum, s) => sum + s.amount, 0)
            },
            reviews: {
                total: reviews.length,
                averageRating: reviews.length > 0 ?
                    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0
            }
        };

        res.json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        console.error('Get user stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні статистики користувача'
        });
    }
};

// @desc    Search users
// @route   GET /api/users/search
// @access  Public
const searchUsers = async (req, res) => {
    try {
        const { q: query, limit = 10 } = req.query;

        const users = await User.searchUsers(query, parseInt(limit));

        res.json({
            success: true,
            data: { users }
        });
    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при пошуку користувачів'
        });
    }
};

module.exports = {
    getUsers,
    getUser,
    updateUser,
    deleteUser,
    getUserStats,
    searchUsers
};
