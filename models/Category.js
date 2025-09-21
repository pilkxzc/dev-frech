const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Назва категорії обов\'язкова'],
        unique: true,
        trim: true,
        maxlength: [50, 'Назва не може перевищувати 50 символів']
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    description: {
        type: String,
        maxlength: [500, 'Опис не може перевищувати 500 символів']
    },
    icon: {
        type: String,
        default: null
    },
    color: {
        type: String,
        default: '#ffffff',
        match: [/^#[0-9A-F]{6}$/i, 'Колір повинен бути у форматі HEX']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    order: {
        type: Number,
        default: 0
    },
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null
    },
    stats: {
        projectsCount: {
            type: Number,
            default: 0
        },
        totalDownloads: {
            type: Number,
            default: 0
        },
        totalRevenue: {
            type: Number,
            default: 0
        }
    },
    seo: {
        title: String,
        description: String,
        keywords: [String]
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for subcategories
categorySchema.virtual('subcategories', {
    ref: 'Category',
    localField: '_id',
    foreignField: 'parent'
});

// Virtual for is parent
categorySchema.virtual('isParent').get(function() {
    return !this.parent;
});

// Indexes
categorySchema.index({ slug: 1 });
categorySchema.index({ isActive: 1, order: 1 });
categorySchema.index({ parent: 1 });

// Pre-save middleware
categorySchema.pre('save', function(next) {
    // Generate slug from name if not provided
    if (!this.slug && this.name) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    
    // Generate SEO title if not provided
    if (!this.seo.title && this.name) {
        this.seo.title = `${this.name} проекти - Dev Frech`;
    }
    
    // Generate SEO description if not provided
    if (!this.seo.description && this.description) {
        this.seo.description = this.description.substring(0, 160);
    }
    
    next();
});

// Method to update stats
categorySchema.methods.updateStats = async function() {
    const Project = mongoose.model('Project');
    const Purchase = mongoose.model('Purchase');
    
    // Count projects in this category
    const projectsCount = await Project.countDocuments({
        category: this.slug,
        status: 'approved',
        isPublic: true
    });
    
    // Get total downloads and revenue
    const projects = await Project.find({
        category: this.slug,
        status: 'approved',
        isPublic: true
    }).select('_id');
    
    const projectIds = projects.map(p => p._id);
    
    const purchaseStats = await Purchase.aggregate([
        {
            $match: {
                project: { $in: projectIds },
                status: 'completed'
            }
        },
        {
            $group: {
                _id: null,
                totalDownloads: { $sum: '$downloadCount' },
                totalRevenue: { $sum: '$amount' }
            }
        }
    ]);
    
    this.stats.projectsCount = projectsCount;
    this.stats.totalDownloads = purchaseStats[0]?.totalDownloads || 0;
    this.stats.totalRevenue = purchaseStats[0]?.totalRevenue || 0;
    
    return this.save();
};

// Method to get public data
categorySchema.methods.getPublicData = function() {
    const categoryObject = this.toObject();
    return categoryObject;
};

// Static method to get active categories
categorySchema.statics.getActiveCategories = function() {
    return this.find({ isActive: true })
        .sort({ order: 1, name: 1 })
        .select('name slug description icon color stats');
};

// Static method to get categories with stats
categorySchema.statics.getCategoriesWithStats = function() {
    return this.find({ isActive: true })
        .populate('subcategories', 'name slug description icon color stats')
        .sort({ order: 1, name: 1 });
};

// Static method to get category by slug
categorySchema.statics.getBySlug = function(slug) {
    return this.findOne({ slug, isActive: true });
};

// Static method to search categories
categorySchema.statics.searchCategories = function(query) {
    return this.find({
        $text: { $search: query },
        isActive: true
    })
    .sort({ score: { $meta: 'textScore' } })
    .select('name slug description icon color stats');
};

// Static method to get popular categories
categorySchema.statics.getPopularCategories = function(limit = 10) {
    return this.find({ isActive: true })
        .sort({ 'stats.projectsCount': -1 })
        .limit(limit)
        .select('name slug description icon color stats');
};

module.exports = mongoose.model('Category', categorySchema);
