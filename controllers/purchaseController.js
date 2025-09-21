const { validationResult } = require('express-validator');
const Purchase = require('../models/Purchase');
const Project = require('../models/Project');
const User = require('../models/User');

// @desc    Get all purchases
// @route   GET /api/purchases
// @access  Private (Admin)
const getPurchases = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const purchases = await Purchase.find()
            .populate('buyer', 'name email')
            .populate('seller', 'name email')
            .populate('project', 'name price')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Purchase.countDocuments();

        res.json({
            success: true,
            data: {
                purchases,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Get purchases error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні покупок'
        });
    }
};

// @desc    Get single purchase
// @route   GET /api/purchases/:id
// @access  Private
const getPurchase = async (req, res) => {
    try {
        const purchase = await Purchase.findById(req.params.id)
            .populate('buyer', 'name email')
            .populate('seller', 'name email')
            .populate('project', 'name price category');

        if (!purchase) {
            return res.status(404).json({
                success: false,
                message: 'Покупка не знайдена'
            });
        }

        // Check if user is buyer, seller, or admin
        const isBuyer = purchase.buyer._id.toString() === req.user._id.toString();
        const isSeller = purchase.seller._id.toString() === req.user._id.toString();
        const isAdmin = req.user.userType === 'admin';

        if (!isBuyer && !isSeller && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для перегляду цієї покупки'
            });
        }

        res.json({
            success: true,
            data: { purchase }
        });
    } catch (error) {
        console.error('Get purchase error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні покупки'
        });
    }
};

// @desc    Create new purchase
// @route   POST /api/purchases
// @access  Private
const createPurchase = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { project, paymentMethod, paymentId, amount, currency = 'USD', license = 'single_use' } = req.body;

        // Check if project exists
        const projectDoc = await Project.findById(project);
        if (!projectDoc) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдений'
            });
        }

        // Check if user is not the author
        if (projectDoc.author.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Не можна купити власний проект'
            });
        }

        // Check if user already purchased this project
        const existingPurchase = await Purchase.findOne({
            buyer: req.user._id,
            project: project,
            status: 'completed'
        });

        if (existingPurchase) {
            return res.status(400).json({
                success: false,
                message: 'Ви вже придбали цей проект'
            });
        }

        const purchase = await Purchase.create({
            buyer: req.user._id,
            seller: projectDoc.author,
            project: project,
            amount: amount,
            currency: currency,
            paymentMethod: paymentMethod,
            paymentId: paymentId,
            license: license
        });

        // Update project stats
        await projectDoc.incrementPurchases(amount);

        // Update user stats
        await User.findByIdAndUpdate(req.user._id, {
            $inc: { 'stats.purchasesCount': 1, 'stats.totalSpent': amount }
        });

        await User.findByIdAndUpdate(projectDoc.author, {
            $inc: { 'stats.salesCount': 1, 'stats.totalEarnings': amount }
        });

        const populatedPurchase = await Purchase.findById(purchase._id)
            .populate('buyer', 'name email')
            .populate('seller', 'name email')
            .populate('project', 'name price category');

        res.status(201).json({
            success: true,
            message: 'Покупка успішно створена',
            data: { purchase: populatedPurchase }
        });
    } catch (error) {
        console.error('Create purchase error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при створенні покупки'
        });
    }
};

// @desc    Update purchase
// @route   PUT /api/purchases/:id
// @access  Private
const updatePurchase = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const purchase = await Purchase.findById(req.params.id);

        if (!purchase) {
            return res.status(404).json({
                success: false,
                message: 'Покупка не знайдена'
            });
        }

        // Check if user is buyer, seller, or admin
        const isBuyer = purchase.buyer.toString() === req.user._id.toString();
        const isSeller = purchase.seller.toString() === req.user._id.toString();
        const isAdmin = req.user.userType === 'admin';

        if (!isBuyer && !isSeller && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для редагування цієї покупки'
            });
        }

        const updatedPurchase = await Purchase.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        .populate('buyer', 'name email')
        .populate('seller', 'name email')
        .populate('project', 'name price category');

        res.json({
            success: true,
            message: 'Покупка успішно оновлена',
            data: { purchase: updatedPurchase }
        });
    } catch (error) {
        console.error('Update purchase error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при оновленні покупки'
        });
    }
};

// @desc    Get user purchases
// @route   GET /api/purchases/user
// @access  Private
const getUserPurchases = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const purchases = await Purchase.getUserPurchases(req.user._id, parseInt(page), parseInt(limit));

        res.json({
            success: true,
            data: { purchases }
        });
    } catch (error) {
        console.error('Get user purchases error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні покупок користувача'
        });
    }
};

// @desc    Get user sales
// @route   GET /api/purchases/sales
// @access  Private
const getUserSales = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const sales = await Purchase.getUserSales(req.user._id, parseInt(page), parseInt(limit));

        res.json({
            success: true,
            data: { sales }
        });
    } catch (error) {
        console.error('Get user sales error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні продажів користувача'
        });
    }
};

// @desc    Get sales statistics
// @route   GET /api/purchases/sales/stats
// @access  Private
const getSalesStats = async (req, res) => {
    try {
        const { period = 'month' } = req.query;

        const stats = await Purchase.getSalesStats(req.user._id, period);

        res.json({
            success: true,
            data: { stats: stats[0] || { totalSales: 0, totalRevenue: 0, averageOrderValue: 0 } }
        });
    } catch (error) {
        console.error('Get sales stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні статистики продажів'
        });
    }
};

// @desc    Request refund
// @route   POST /api/purchases/:id/refund
// @access  Private
const requestRefund = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { reason } = req.body;
        const purchase = await Purchase.findById(req.params.id);

        if (!purchase) {
            return res.status(404).json({
                success: false,
                message: 'Покупка не знайдена'
            });
        }

        // Check if user is the buyer
        if (purchase.buyer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для запиту повернення'
            });
        }

        await purchase.requestRefund(reason);

        res.json({
            success: true,
            message: 'Запит на повернення успішно відправлений'
        });
    } catch (error) {
        console.error('Request refund error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при запиті повернення'
        });
    }
};

// @desc    Process refund
// @route   POST /api/purchases/:id/refund/process
// @access  Private (Admin)
const processRefund = async (req, res) => {
    try {
        const purchase = await Purchase.findById(req.params.id);

        if (!purchase) {
            return res.status(404).json({
                success: false,
                message: 'Покупка не знайдена'
            });
        }

        await purchase.processRefund(req.user._id);

        res.json({
            success: true,
            message: 'Повернення успішно оброблено'
        });
    } catch (error) {
        console.error('Process refund error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при обробці повернення'
        });
    }
};

module.exports = {
    getPurchases,
    getPurchase,
    createPurchase,
    updatePurchase,
    getUserPurchases,
    getUserSales,
    getSalesStats,
    requestRefund,
    processRefund
};
