const { validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');
const File = require('../models/File');

// @desc    Upload file
// @route   POST /api/upload
// @access  Private
const uploadFile = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Помилка валідації',
                errors: errors.array()
            });
        }

        if (!req.file && !req.files) {
            return res.status(400).json({
                success: false,
                message: 'Файл не надано'
            });
        }

        const { type } = req.body;
        const files = req.files || [req.file];
        const uploadedFiles = [];

        for (const file of files) {
            const fileData = {
                filename: file.filename,
                originalName: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
                path: file.path,
                type: type,
                uploadedBy: req.user._id
            };

            const savedFile = await File.create(fileData);
            uploadedFiles.push(savedFile);
        }

        res.status(201).json({
            success: true,
            message: 'Файл(и) успішно завантажено',
            data: { files: uploadedFiles }
        });
    } catch (error) {
        console.error('Upload file error:', error);
        
        // Clean up uploaded files on error
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        if (req.files) {
            req.files.forEach(file => {
                fs.unlinkSync(file.path);
            });
        }

        res.status(500).json({
            success: false,
            message: 'Помилка сервера при завантаженні файлу'
        });
    }
};

// @desc    Get file
// @route   GET /api/upload/:id
// @access  Private
const getFile = async (req, res) => {
    try {
        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'Файл не знайдений'
            });
        }

        // Check if user has access to this file
        if (file.uploadedBy.toString() !== req.user._id.toString() && req.user.userType !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для доступу до цього файлу'
            });
        }

        res.json({
            success: true,
            data: { file }
        });
    } catch (error) {
        console.error('Get file error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні файлу'
        });
    }
};

// @desc    Get user uploads
// @route   GET /api/upload
// @access  Private
const getUploads = async (req, res) => {
    try {
        const { type } = req.query;
        const query = { uploadedBy: req.user._id };
        
        if (type) {
            query.type = type;
        }

        const files = await File.find(query)
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({
            success: true,
            data: { files }
        });
    } catch (error) {
        console.error('Get uploads error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при отриманні файлів'
        });
    }
};

// @desc    Delete file
// @route   DELETE /api/upload/:id
// @access  Private
const deleteFile = async (req, res) => {
    try {
        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({
                success: false,
                message: 'Файл не знайдений'
            });
        }

        // Check if user has access to this file
        if (file.uploadedBy.toString() !== req.user._id.toString() && req.user.userType !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Недостатньо прав для видалення цього файлу'
            });
        }

        // Delete physical file
        if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }

        // Delete database record
        await File.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Файл успішно видалено'
        });
    } catch (error) {
        console.error('Delete file error:', error);
        res.status(500).json({
            success: false,
            message: 'Помилка сервера при видаленні файлу'
        });
    }
};

module.exports = {
    uploadFile,
    getFile,
    getUploads,
    deleteFile
};
