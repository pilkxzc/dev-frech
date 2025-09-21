const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Токен доступу не надано'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-frech-secret');
        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Користувач не знайдений'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Акаунт деактивовано'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Недійсний токен'
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Токен застарів'
            });
        }

        console.error('Auth middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера'
        });
    }
};

const optionalAuth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-frech-secret');
            const user = await User.findById(decoded.id).select('-password');
            
            if (user && user.isActive) {
                req.user = user;
            }
        }
        
        next();
    } catch (error) {
        // Ignore auth errors for optional auth
        next();
    }
};

const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Авторизація необхідна'
            });
        }

        if (!roles.includes(req.user.userType)) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав доступу'
            });
        }

        next();
    };
};

const requireSeller = requireRole(['seller', 'both']);
const requireBuyer = requireRole(['buyer', 'both']);

module.exports = {
    auth,
    optionalAuth,
    requireRole,
    requireSeller,
    requireBuyer
};
