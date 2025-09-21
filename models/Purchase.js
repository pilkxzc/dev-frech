const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    amount: {
        type: Number,
        required: [true, 'Сума покупки обов\'язкова'],
        min: [0, 'Сума не може бути від\'ємною']
    },
    currency: {
        type: String,
        default: 'USD',
        enum: ['USD', 'EUR', 'UAH']
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'cancelled', 'refunded'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        enum: ['stripe', 'paypal', 'crypto', 'bank_transfer'],
        required: true
    },
    paymentId: {
        type: String,
        required: true
    },
    transactionId: {
        type: String,
        unique: true,
        sparse: true
    },
    downloadCount: {
        type: Number,
        default: 0
    },
    maxDownloads: {
        type: Number,
        default: 5
    },
    expiresAt: {
        type: Date,
        default: null // null means unlimited
    },
    files: {
        main: {
            url: String,
            filename: String,
            size: Number,
            downloadedAt: Date
        },
        demo: {
            url: String,
            filename: String,
            size: Number,
            downloadedAt: Date
        },
        documentation: {
            url: String,
            filename: String,
            size: Number,
            downloadedAt: Date
        }
    },
    license: {
        type: String,
        default: 'single_use',
        enum: ['single_use', 'commercial', 'extended']
    },
    notes: {
        type: String,
        maxlength: [500, 'Примітки не можуть перевищувати 500 символів']
    },
    refund: {
        requested: {
            type: Boolean,
            default: false
        },
        requestedAt: Date,
        reason: String,
        processed: {
            type: Boolean,
            default: false
        },
        processedAt: Date,
        amount: Number,
        processedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for is expired
purchaseSchema.virtual('isExpired').get(function() {
    if (!this.expiresAt) return false;
    return new Date() > this.expiresAt;
});

// Virtual for can download
purchaseSchema.virtual('canDownload').get(function() {
    if (this.status !== 'completed') return false;
    if (this.isExpired) return false;
    if (this.downloadCount >= this.maxDownloads) return false;
    return true;
});

// Virtual for remaining downloads
purchaseSchema.virtual('remainingDownloads').get(function() {
    return Math.max(0, this.maxDownloads - this.downloadCount);
});

// Indexes
purchaseSchema.index({ buyer: 1, createdAt: -1 });
purchaseSchema.index({ seller: 1, createdAt: -1 });
purchaseSchema.index({ project: 1 });
purchaseSchema.index({ status: 1 });
purchaseSchema.index({ paymentId: 1 });
purchaseSchema.index({ transactionId: 1 });

// Pre-save middleware
purchaseSchema.pre('save', async function(next) {
    // Generate transaction ID if not provided
    if (!this.transactionId) {
        this.transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    
    // Set expiration date based on license type
    if (this.license === 'single_use' && !this.expiresAt) {
        this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    } else if (this.license === 'commercial' && !this.expiresAt) {
        this.expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
    }
    
    next();
});

// Method to increment download count
purchaseSchema.methods.incrementDownload = function() {
    if (this.canDownload) {
        this.downloadCount += 1;
        return this.save();
    }
    throw new Error('Cannot download: purchase expired or limit reached');
};

// Method to request refund
purchaseSchema.methods.requestRefund = function(reason) {
    if (this.status !== 'completed') {
        throw new Error('Cannot refund incomplete purchase');
    }
    
    if (this.refund.requested) {
        throw new Error('Refund already requested');
    }
    
    this.refund = {
        requested: true,
        requestedAt: new Date(),
        reason: reason
    };
    
    return this.save();
};

// Method to process refund
purchaseSchema.methods.processRefund = function(processedBy) {
    if (!this.refund.requested) {
        throw new Error('No refund requested');
    }
    
    this.refund.processed = true;
    this.refund.processedAt = new Date();
    this.refund.amount = this.amount;
    this.refund.processedBy = processedBy;
    this.status = 'refunded';
    
    return this.save();
};

// Method to get download URL
purchaseSchema.methods.getDownloadUrl = function(fileType = 'main') {
    if (!this.canDownload) {
        throw new Error('Download not available');
    }
    
    const file = this.files[fileType];
    if (!file || !file.url) {
        throw new Error('File not available');
    }
    
    return file.url;
};

// Static method to get user purchases
purchaseSchema.statics.getUserPurchases = function(userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    
    return this.find({ buyer: userId })
        .populate('project', 'name price category author')
        .populate('seller', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
};

// Static method to get user sales
purchaseSchema.statics.getUserSales = function(userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    
    return this.find({ seller: userId })
        .populate('project', 'name price category')
        .populate('buyer', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
};

// Static method to get sales statistics
purchaseSchema.statics.getSalesStats = function(userId, period = 'month') {
    const now = new Date();
    let startDate;
    
    switch (period) {
        case 'day':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
        case 'week':
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
        case 'month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case 'year':
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
        default:
            startDate = new Date(0);
    }
    
    return this.aggregate([
        {
            $match: {
                seller: mongoose.Types.ObjectId(userId),
                status: 'completed',
                createdAt: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: null,
                totalSales: { $sum: 1 },
                totalRevenue: { $sum: '$amount' },
                averageOrderValue: { $avg: '$amount' }
            }
        }
    ]);
};

// Static method to get project sales
purchaseSchema.statics.getProjectSales = function(projectId) {
    return this.find({ project: projectId, status: 'completed' })
        .populate('buyer', 'name')
        .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Purchase', purchaseSchema);
