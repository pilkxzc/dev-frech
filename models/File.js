const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true
    },
    originalName: {
        type: String,
        required: true
    },
    mimetype: {
        type: String,
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    path: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['main', 'demo', 'documentation', 'screenshot', 'screenshots', 'documents']
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        default: null
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    downloadCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for file URL
fileSchema.virtual('url').get(function() {
    return `/uploads/${this.filename}`;
});

// Virtual for file extension
fileSchema.virtual('extension').get(function() {
    return path.extname(this.originalName);
});

// Indexes
fileSchema.index({ uploadedBy: 1, createdAt: -1 });
fileSchema.index({ project: 1 });
fileSchema.index({ type: 1 });

// Method to increment download count
fileSchema.methods.incrementDownload = function() {
    this.downloadCount += 1;
    return this.save();
};

// Method to get public data
fileSchema.methods.getPublicData = function() {
    const fileObject = this.toObject();
    delete fileObject.path;
    return fileObject;
};

// Static method to get user files
fileSchema.statics.getUserFiles = function(userId, type = null) {
    const query = { uploadedBy: userId };
    if (type) query.type = type;
    
    return this.find(query).sort({ createdAt: -1 });
};

// Static method to get project files
fileSchema.statics.getProjectFiles = function(projectId) {
    return this.find({ project: projectId }).sort({ type: 1, createdAt: 1 });
};

module.exports = mongoose.model('File', fileSchema);
