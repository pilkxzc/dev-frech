const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Ім\'я обов\'язкове'],
        trim: true,
        maxlength: [50, 'Ім\'я не може перевищувати 50 символів']
    },
    email: {
        type: String,
        required: [true, 'Email обов\'язковий'],
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Введіть валідний email']
    },
    password: {
        type: String,
        required: [true, 'Пароль обов\'язковий'],
        minlength: [6, 'Пароль повинен містити мінімум 6 символів'],
        select: false
    },
    userType: {
        type: String,
        enum: ['buyer', 'seller', 'both'],
        default: 'buyer'
    },
    avatar: {
        type: String,
        default: null
    },
    bio: {
        type: String,
        maxlength: [500, 'Біографія не може перевищувати 500 символів']
    },
    location: {
        type: String,
        maxlength: [100, 'Місцезнаходження не може перевищувати 100 символів']
    },
    website: {
        type: String,
        match: [/^https?:\/\/.+/, 'Введіть валідний URL']
    },
    skills: [{
        type: String,
        trim: true
    }],
    isVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date,
        default: Date.now
    },
    preferences: {
        notifications: {
            email: {
                type: Boolean,
                default: true
            },
            sales: {
                type: Boolean,
                default: true
            },
            updates: {
                type: Boolean,
                default: true
            }
        },
        theme: {
            type: String,
            enum: ['light', 'dark', 'auto'],
            default: 'dark'
        },
        language: {
            type: String,
            default: 'uk'
        }
    },
    stats: {
        projectsCount: {
            type: Number,
            default: 0
        },
        salesCount: {
            type: Number,
            default: 0
        },
        purchasesCount: {
            type: Number,
            default: 0
        },
        totalEarnings: {
            type: Number,
            default: 0
        },
        totalSpent: {
            type: Number,
            default: 0
        },
        averageRating: {
            type: Number,
            default: 0
        }
    },
    socialLinks: {
        github: String,
        linkedin: String,
        twitter: String,
        portfolio: String
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
    return this.name;
});

// Index for search
userSchema.index({ name: 'text', email: 'text', bio: 'text' });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get public profile
userSchema.methods.getPublicProfile = function() {
    const userObject = this.toObject();
    delete userObject.password;
    delete userObject.email;
    delete userObject.preferences;
    return userObject;
};

// Method to update stats
userSchema.methods.updateStats = function() {
    return this.constructor.aggregate([
        { $match: { _id: this._id } },
        {
            $lookup: {
                from: 'projects',
                localField: '_id',
                foreignField: 'author',
                as: 'projects'
            }
        },
        {
            $lookup: {
                from: 'purchases',
                localField: '_id',
                foreignField: 'buyer',
                as: 'purchases'
            }
        },
        {
            $lookup: {
                from: 'reviews',
                localField: '_id',
                foreignField: 'author',
                as: 'reviews'
            }
        },
        {
            $addFields: {
                'stats.projectsCount': { $size: '$projects' },
                'stats.purchasesCount': { $size: '$purchases' },
                'stats.totalSpent': { $sum: '$purchases.amount' }
            }
        }
    ]);
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: email.toLowerCase() });
};

// Static method to search users
userSchema.statics.searchUsers = function(query, limit = 10) {
    return this.find({
        $text: { $search: query },
        isActive: true
    })
    .select('name email avatar bio stats userType')
    .limit(limit);
};

module.exports = mongoose.model('User', userSchema);
