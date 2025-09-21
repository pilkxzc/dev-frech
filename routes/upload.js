const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, param } = require('express-validator');
const {
    uploadFile,
    deleteFile,
    getFile,
    getUploads
} = require('../controllers/uploadController');
const { auth } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    // Define allowed file types
    const allowedTypes = {
        'image/jpeg': '.jpg',
        'image/png': '.png',
        'image/gif': '.gif',
        'image/webp': '.webp',
        'application/zip': '.zip',
        'application/x-rar-compressed': '.rar',
        'application/x-7z-compressed': '.7z',
        'application/pdf': '.pdf',
        'text/plain': '.txt',
        'application/json': '.json',
        'application/javascript': '.js',
        'text/css': '.css',
        'text/html': '.html',
        'application/xml': '.xml'
    };

    if (allowedTypes[file.mimetype]) {
        cb(null, true);
    } else {
        cb(new Error('Непідтримуваний тип файлу'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 524288000, // 500MB
        files: 10
    },
    fileFilter: fileFilter
});

const router = express.Router();

// @route   POST /api/upload
// @desc    Upload file
// @access  Private
router.post('/', [
    auth,
    upload.single('file'),
    body('type')
        .isIn(['main', 'demo', 'documentation', 'screenshot'])
        .withMessage('Невірний тип файлу')
], uploadFile);

// @route   POST /api/upload/multiple
// @desc    Upload multiple files
// @access  Private
router.post('/multiple', [
    auth,
    upload.array('files', 10),
    body('type')
        .isIn(['screenshots', 'documents'])
        .withMessage('Невірний тип файлів')
], uploadFile);

// @route   GET /api/upload
// @desc    Get user uploads
// @access  Private
router.get('/', [
    auth,
    body('type')
        .optional()
        .isIn(['main', 'demo', 'documentation', 'screenshot'])
        .withMessage('Невірний тип файлу')
], getUploads);

// @route   GET /api/upload/:id
// @desc    Get file
// @access  Private
router.get('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID файлу')
], getFile);

// @route   DELETE /api/upload/:id
// @desc    Delete file
// @access  Private
router.delete('/:id', [
    auth,
    param('id')
        .isMongoId()
        .withMessage('Невірний ID файлу')
], deleteFile);

module.exports = router;
