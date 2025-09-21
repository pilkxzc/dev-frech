const { validationResult } = require('express-validator');
const Review = require('../models/Review');
const Project = require('../models/Project');
const Purchase = require('../models/Purchase');

// @desc    Get all reviews
// @route   GET /api/reviews
// @access  Public
const getReviews = async (req, res) => {
    try {
        const { page = 1, limit = 20, project, author, rating } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const filters = { isPublic: true, 'moderation.status': 'approved' };
        
        if (project) filters.project = project;
        if (author) filters.author = author;
        if (rating) filters.rating = parseInt(rating);

        const reviews = await Review.find(filters)
            .populate('project', 'name price category')
            .populate('author', 'name avatar')
            .populate('response.author', 'name avatar')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Review.countDocuments(filters);

        res.json({
            success: true,
            data: {
                reviews,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні відгуків'
        });
    }
};

// @desc    Get single review
// @route   GET /api/reviews/:id
// @access  Public
const getReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id)
            .populate('project', 'name price category')
            .populate('author', 'name avatar')
            .populate('response.author', 'name avatar');

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Відгук не знайдений'
            });
        }

        res.json({
            success: true,
            data: { review }
        });
    } catch (error) {
        console.error('Get review error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні відгуку'
        });
    }
};

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { project, rating, title, comment } = req.body;

        // Check if project exists
        const projectExists = await Project.findById(project);
        if (!projectExists) {
            return res.status(404).json({
                success: false,
                message: 'Проект не знайдений'
            });
        }

        // Check if user has purchased this project
        const purchase = await Purchase.findOne({
            buyer: req.user._id,
            project: project,
            status: 'completed'
        });

        if (!purchase && projectExists.price > 0) {
            return res.status(403).json({
                success: false,
                message: 'Необхідно придбати проект для залишення відгуку'
            });
        }

        // Check if user already reviewed this project
        const existingReview = await Review.findOne({
            project: project,
            author: req.user._id
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'Ви вже залишили відгук для цього проекту'
            });
        }

        const review = await Review.create({
            project,
            author: req.user._id,
            rating,
            title,
            comment
        });

        // Update project rating
        await projectExists.updateRating();

        const populatedReview = await Review.findById(review._id)
            .populate('project', 'name price category')
            .populate('author', 'name avatar');

        res.status(201).json({
            success: true,
            message: 'Відгук успішно створений',
            data: { review: populatedReview }
        });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при створенні відгуку'
        });
    }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Відгук не знайдений'
            });
        }

        // Check if user is the author
        if (review.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для редагування цього відгуку'
            });
        }

        const updatedReview = await Review.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        .populate('project', 'name price category')
        .populate('author', 'name avatar');

        // Update project rating
        const project = await Project.findById(review.project);
        if (project) {
            await project.updateRating();
        }

        res.json({
            success: true,
            message: 'Відгук успішно оновлено',
            data: { review: updatedReview }
        });
    } catch (error) {
        console.error('Update review error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при оновленні відгуку'
        });
    }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Відгук не знайдений'
            });
        }

        // Check if user is the author
        if (review.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для видалення цього відгуку'
            });
        }

        await Review.findByIdAndDelete(req.params.id);

        // Update project rating
        const project = await Project.findById(review.project);
        if (project) {
            await project.updateRating();
        }

        res.json({
            success: true,
            message: 'Відгук успішно видалено'
        });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при видаленні відгуку'
        });
    }
};

// @desc    Get project reviews
// @route   GET /api/reviews/project/:projectId
// @access  Public
const getProjectReviews = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const reviews = await Review.getProjectReviews(req.params.projectId, parseInt(page), parseInt(limit));

        res.json({
            success: true,
            data: { reviews }
        });
    } catch (error) {
        console.error('Get project reviews error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні відгуків проекту'
        });
    }
};

// @desc    Get user reviews
// @route   GET /api/reviews/user/:userId
// @access  Public
const getUserReviews = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const reviews = await Review.getUserReviews(req.params.userId, parseInt(page), parseInt(limit));

        res.json({
            success: true,
            data: { reviews }
        });
    } catch (error) {
        console.error('Get user reviews error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні відгуків користувача'
        });
    }
};

// @desc    Mark review as helpful
// @route   POST /api/reviews/:id/helpful
// @access  Private
const markHelpful = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Відгук не знайдений'
            });
        }

        await review.markHelpful(req.user._id);

        res.json({
            success: true,
            message: 'Відгук відмічений як корисний'
        });
    } catch (error) {
        console.error('Mark helpful error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при оцінці відгуку'
        });
    }
};

// @desc    Add response to review
// @route   POST /api/reviews/:id/response
// @access  Private
const addResponse = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        const { text } = req.body;
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Відгук не знайдений'
            });
        }

        // Check if user is the project author
        const project = await Project.findById(review.project);
        if (!project || project.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Тільки автор проекту може відповідати на відгуки'
            });
        }

        await review.addResponse(text, req.user._id);

        res.json({
            success: true,
            message: 'Відповідь успішно додана'
        });
    } catch (error) {
        console.error('Add response error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при додаванні відповіді'
        });
    }
};

module.exports = {
    getReviews,
    getReview,
    createReview,
    updateReview,
    deleteReview,
    getProjectReviews,
    getUserReviews,
    markHelpful,
    addResponse
};
