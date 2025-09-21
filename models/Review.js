const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rating: {
        type: Number,
        required: [true, 'Рейтинг обов\'язковий'],
        min: [1, 'Рейтинг не може бути менше 1'],
        max: [5, 'Рейтинг не може бути більше 5']
    },
    title: {
        type: String,
        required: [true, 'Заголовок відгуку обов\'язковий'],
        trim: true,
        maxlength: [100, 'Заголовок не може перевищувати 100 символів']
    },
    comment: {
        type: String,
        required: [true, 'Коментар обов\'язковий'],
        trim: true,
        maxlength: [1000, 'Коментар не може перевищувати 1000 символів']
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isPublic: {
        type: Boolean,
        default: true
    },
    helpful: {
        count: {
            type: Number,
            default: 0
        },
        users: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }]
    },
    response: {
        text: String,
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: Date
    },
    moderation: {
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reviewedAt: Date,
        notes: String
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for helpful percentage
reviewSchema.virtual('helpfulPercentage').get(function() {
    if (this.helpful.count === 0) return 0;
    return Math.round((this.helpful.count / 10) * 100); // Assuming 10 is max helpful votes
});

// Indexes
reviewSchema.index({ project: 1, createdAt: -1 });
reviewSchema.index({ author: 1, createdAt: -1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ 'moderation.status': 1 });

// Compound index to ensure one review per user per project
reviewSchema.index({ project: 1, author: 1 }, { unique: true });

// Pre-save middleware
reviewSchema.pre('save', async function(next) {
    // Update project rating when review is saved
    if (this.isModified('rating') && this.isPublic) {
        const Project = mongoose.model('Project');
        const project = await Project.findById(this.project);
        if (project) {
            await project.updateRating();
        }
    }
    
    next();
});

// Pre-remove middleware
reviewSchema.pre('remove', async function(next) {
    // Update project rating when review is removed
    const Project = mongoose.model('Project');
    const project = await Project.findById(this.project);
    if (project) {
        await project.updateRating();
    }
    
    next();
});

// Method to mark as helpful
reviewSchema.methods.markHelpful = function(userId) {
    if (!this.helpful.users.includes(userId)) {
        this.helpful.users.push(userId);
        this.helpful.count += 1;
        return this.save();
    }
    return Promise.resolve(this);
};

// Method to unmark as helpful
reviewSchema.methods.unmarkHelpful = function(userId) {
    const index = this.helpful.users.indexOf(userId);
    if (index > -1) {
        this.helpful.users.splice(index, 1);
        this.helpful.count -= 1;
        return this.save();
    }
    return Promise.resolve(this);
};

// Method to add response
reviewSchema.methods.addResponse = function(text, authorId) {
    this.response = {
        text,
        author: authorId,
        createdAt: new Date()
    };
    return this.save();
};

// Method to get public data
reviewSchema.methods.getPublicData = function() {
    const reviewObject = this.toObject();
    delete reviewObject.moderation;
    return reviewObject;
};

// Static method to get project reviews
reviewSchema.statics.getProjectReviews = function(projectId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    
    return this.find({
        project: projectId,
        isPublic: true,
        'moderation.status': 'approved'
    })
    .populate('author', 'name avatar')
    .populate('response.author', 'name avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
};

// Static method to get user reviews
reviewSchema.statics.getUserReviews = function(userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    
    return this.find({
        author: userId,
        isPublic: true
    })
    .populate('project', 'name price category')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
};

// Static method to get rating distribution
reviewSchema.statics.getRatingDistribution = function(projectId) {
    return this.aggregate([
        { $match: { project: mongoose.Types.ObjectId(projectId), isPublic: true } },
        {
            $group: {
                _id: '$rating',
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: -1 } }
    ]);
};

// Static method to get average rating
reviewSchema.statics.getAverageRating = function(projectId) {
    return this.aggregate([
        { $match: { project: mongoose.Types.ObjectId(projectId), isPublic: true } },
        {
            $group: {
                _id: null,
                average: { $avg: '$rating' },
                count: { $sum: 1 }
            }
        }
    ]);
};

// Static method to search reviews
reviewSchema.statics.searchReviews = function(query, filters = {}) {
    const searchQuery = {
        $text: { $search: query },
        isPublic: true,
        'moderation.status': 'approved'
    };
    
    if (filters.project) {
        searchQuery.project = filters.project;
    }
    
    if (filters.author) {
        searchQuery.author = filters.author;
    }
    
    if (filters.rating) {
        searchQuery.rating = filters.rating;
    }
    
    return this.find(searchQuery)
        .populate('project', 'name')
        .populate('author', 'name avatar')
        .sort({ score: { $meta: 'textScore' }, createdAt: -1 });
};

module.exports = mongoose.model('Review', reviewSchema);
