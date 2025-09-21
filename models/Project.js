const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Назва проекту обов\'язкова'],
        trim: true,
        maxlength: [100, 'Назва не може перевищувати 100 символів']
    },
    description: {
        type: String,
        required: [true, 'Опис проекту обов\'язковий'],
        maxlength: [2000, 'Опис не може перевищувати 2000 символів']
    },
    shortDescription: {
        type: String,
        maxlength: [300, 'Короткий опис не може перевищувати 300 символів']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: [0, 'Ціна не може бути від\'ємною'],
        default: 0
    },
    category: {
        type: String,
        required: [true, 'Категорія обов\'язкова'],
        enum: ['web', 'mobile', 'desktop', 'scripts', 'libraries', 'games']
    },
    language: {
        type: String,
        required: [true, 'Мова програмування обов\'язкова'],
        trim: true
    },
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    version: {
        type: String,
        default: '1.0.0',
        match: [/^\d+\.\d+\.\d+$/, 'Версія повинна бути у форматі x.y.z']
    },
    size: {
        type: String,
        default: '0 MB'
    },
    license: {
        type: String,
        default: 'MIT',
        enum: ['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause', 'ISC', 'Proprietary']
    },
    compatibility: {
        type: String,
        default: 'Всі платформи'
    },
    screenshots: [{
        url: String,
        alt: String,
        order: Number
    }],
    files: {
        main: {
            url: String,
            filename: String,
            size: Number,
            uploadedAt: Date
        },
        demo: {
            url: String,
            filename: String,
            size: Number,
            uploadedAt: Date
        },
        documentation: {
            url: String,
            filename: String,
            size: Number,
            uploadedAt: Date
        }
    },
    gitIntegration: {
        url: String,
        branch: {
            type: String,
            default: 'main'
        },
        lastSync: Date,
        provider: {
            type: String,
            enum: ['github', 'gitlab', 'bitbucket']
        }
    },
    status: {
        type: String,
        enum: ['draft', 'pending', 'approved', 'rejected', 'suspended'],
        default: 'draft'
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    hasDemo: {
        type: Boolean,
        default: false
    },
    features: [{
        title: String,
        description: String
    }],
    installationSteps: [{
        title: String,
        description: String,
        code: String
    }],
    documentation: [{
        title: String,
        description: String,
        url: String,
        type: {
            type: String,
            enum: ['docs', 'api', 'github', 'other']
        }
    }],
    changelog: [{
        version: String,
        date: Date,
        changes: [String]
    }],
    stats: {
        views: {
            type: Number,
            default: 0
        },
        downloads: {
            type: Number,
            default: 0
        },
        purchases: {
            type: Number,
            default: 0
        },
        rating: {
            average: {
                type: Number,
                default: 0,
                min: 0,
                max: 5
            },
            count: {
                type: Number,
                default: 0
            }
        },
        revenue: {
            type: Number,
            default: 0
        }
    },
    seo: {
        title: String,
        description: String,
        keywords: [String]
    },
    moderation: {
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reviewedAt: Date,
        notes: String,
        rejectionReason: String
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for average rating
projectSchema.virtual('averageRating').get(function() {
    return this.stats.rating.average;
});

// Virtual for total reviews
projectSchema.virtual('totalReviews').get(function() {
    return this.stats.rating.count;
});

// Virtual for is free
projectSchema.virtual('isFree').get(function() {
    return this.price === 0;
});

// Indexes
projectSchema.index({ name: 'text', description: 'text', tags: 'text' });
projectSchema.index({ category: 1, status: 1, isPublic: 1 });
projectSchema.index({ author: 1, status: 1 });
projectSchema.index({ 'stats.rating.average': -1 });
projectSchema.index({ 'stats.downloads': -1 });
projectSchema.index({ createdAt: -1 });

// Pre-save middleware
projectSchema.pre('save', function(next) {
    // Generate short description if not provided
    if (!this.shortDescription && this.description) {
        this.shortDescription = this.description.substring(0, 300);
    }
    
    // Generate SEO title if not provided
    if (!this.seo.title) {
        this.seo.title = `${this.name} - ${this.language} проект`;
    }
    
    // Generate SEO description if not provided
    if (!this.seo.description) {
        this.seo.description = this.shortDescription || this.description.substring(0, 160);
    }
    
    next();
});

// Method to increment views
projectSchema.methods.incrementViews = function() {
    this.stats.views += 1;
    return this.save();
};

// Method to increment downloads
projectSchema.methods.incrementDownloads = function() {
    this.stats.downloads += 1;
    return this.save();
};

// Method to increment purchases
projectSchema.methods.incrementPurchases = function(amount = 0) {
    this.stats.purchases += 1;
    this.stats.revenue += amount;
    return this.save();
};

// Method to update rating
projectSchema.methods.updateRating = async function() {
    const Review = mongoose.model('Review');
    const stats = await Review.aggregate([
        { $match: { project: this._id } },
        {
            $group: {
                _id: null,
                average: { $avg: '$rating' },
                count: { $sum: 1 }
            }
        }
    ]);
    
    if (stats.length > 0) {
        this.stats.rating.average = Math.round(stats[0].average * 10) / 10;
        this.stats.rating.count = stats[0].count;
    } else {
        this.stats.rating.average = 0;
        this.stats.rating.count = 0;
    }
    
    return this.save();
};

// Method to get public data
projectSchema.methods.getPublicData = function() {
    const projectObject = this.toObject();
    delete projectObject.moderation;
    return projectObject;
};

// Static method to search projects
projectSchema.statics.searchProjects = function(query, filters = {}) {
    const searchQuery = {
        $text: { $search: query },
        status: 'approved',
        isPublic: true
    };
    
    // Apply filters
    if (filters.category) {
        searchQuery.category = filters.category;
    }
    
    if (filters.language) {
        searchQuery.language = { $in: filters.language };
    }
    
    if (filters.priceMin !== undefined) {
        searchQuery.price = { $gte: filters.priceMin };
    }
    
    if (filters.priceMax !== undefined) {
        searchQuery.price = { ...searchQuery.price, $lte: filters.priceMax };
    }
    
    if (filters.ratingMin !== undefined) {
        searchQuery['stats.rating.average'] = { $gte: filters.ratingMin };
    }
    
    return this.find(searchQuery)
        .populate('author', 'name avatar stats')
        .sort({ score: { $meta: 'textScore' }, 'stats.rating.average': -1 });
};

// Static method to get popular projects
projectSchema.statics.getPopularProjects = function(limit = 10) {
    return this.find({
        status: 'approved',
        isPublic: true
    })
    .populate('author', 'name avatar')
    .sort({ 'stats.downloads': -1, 'stats.rating.average': -1 })
    .limit(limit);
};

// Static method to get recent projects
projectSchema.statics.getRecentProjects = function(limit = 10) {
    return this.find({
        status: 'approved',
        isPublic: true
    })
    .populate('author', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Project', projectSchema);
