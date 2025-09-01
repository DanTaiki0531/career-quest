"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Get user profile
router.get('/profile', auth_1.authenticateToken, async (req, res) => {
    try {
        res.json({
            user: {
                id: req.user.id,
                name: req.user.name,
                email: req.user.email,
                level: req.user.level,
                exp: req.user.exp,
                maxExp: req.user.max_exp,
                avatarData: JSON.parse(req.user.avatar_data),
                activeTitle: req.user.active_title,
                createdAt: req.user.created_at,
            },
        });
    }
    catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            error: 'Failed to fetch user profile',
        });
    }
});
// Update user profile
router.patch('/profile', [
    auth_1.authenticateToken,
    (0, express_validator_1.body)('name').optional().trim().isLength({ min: 1, max: 50 }).withMessage('Name must be between 1 and 50 characters'),
    (0, express_validator_1.body)('avatarData').optional().isObject().withMessage('Avatar data must be an object'),
    (0, express_validator_1.body)('activeTitle').optional().trim().isLength({ max: 50 }).withMessage('Active title must be less than 50 characters'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: 'Validation failed',
                details: errors.array(),
            });
        }
        const { name, avatarData, activeTitle } = req.body;
        const updateData = {};
        if (name !== undefined) {
            updateData.name = name;
        }
        if (avatarData !== undefined) {
            updateData.avatar_data = JSON.stringify(avatarData);
        }
        if (activeTitle !== undefined) {
            updateData.active_title = activeTitle;
        }
        await req.user.update(updateData);
        res.json({
            message: 'Profile updated successfully',
            user: {
                id: req.user.id,
                name: req.user.name,
                email: req.user.email,
                level: req.user.level,
                exp: req.user.exp,
                maxExp: req.user.max_exp,
                avatarData: JSON.parse(req.user.avatar_data),
                activeTitle: req.user.active_title,
                createdAt: req.user.created_at,
            },
        });
    }
    catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            error: 'Failed to update profile',
        });
    }
});
// Change password
router.patch('/password', [
    auth_1.authenticateToken,
    (0, express_validator_1.body)('currentPassword').notEmpty().withMessage('Current password is required'),
    (0, express_validator_1.body)('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long'),
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: 'Validation failed',
                details: errors.array(),
            });
        }
        const { currentPassword, newPassword } = req.body;
        // Verify current password
        const bcrypt = require('bcryptjs');
        const isValidPassword = await bcrypt.compare(currentPassword, req.user.password_hash);
        if (!isValidPassword) {
            return res.status(400).json({
                error: 'Current password is incorrect',
            });
        }
        // Hash new password
        const salt = await bcrypt.genSalt(12);
        const newPasswordHash = await bcrypt.hash(newPassword, salt);
        await req.user.update({
            password_hash: newPasswordHash,
        });
        res.json({
            message: 'Password changed successfully',
        });
    }
    catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            error: 'Failed to change password',
        });
    }
});
exports.default = router;
//# sourceMappingURL=users.js.map