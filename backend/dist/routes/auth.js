"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const User_1 = __importDefault(require("../models/User"));
const router = express_1.default.Router();
// Helper function to format user response
const formatUserResponse = (user) => {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        level: user.level,
        exp: user.exp,
        maxExp: user.max_exp,
        avatarData: user.avatar_data ? JSON.parse(user.avatar_data) : {},
        activeTitle: user.active_title,
    };
};
// Password validation helper
const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) {
        errors.push('Password must be at least 8 characters long');
    }
    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }
    if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number');
    }
    return {
        valid: errors.length === 0,
        errors,
    };
};
// Validation middleware
const validateRegistration = [
    (0, express_validator_1.body)('name')
        .trim()
        .isLength({ min: 1, max: 50 })
        .withMessage('Name must be between 1 and 50 characters')
        .escape(),
    (0, express_validator_1.body)('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email')
        .custom(async (email) => {
        const existingUser = await User_1.default.findOne({ where: { email } });
        if (existingUser) {
            throw new Error('Email already in use');
        }
    }),
    (0, express_validator_1.body)('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
        .custom((password) => {
        const validation = validatePassword(password);
        if (!validation.valid) {
            throw new Error(validation.errors.join(', '));
        }
        return true;
    }),
];
const validateLogin = [
    (0, express_validator_1.body)('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    (0, express_validator_1.body)('password')
        .notEmpty()
        .withMessage('Password is required'),
];
// Register endpoint
router.post('/register', validateRegistration, async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            throw new errorHandler_1.AppError('Validation failed', 400, 'VALIDATION_ERROR');
        }
        const { name, email, password } = req.body;
        // Hash password with secure settings
        const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
        const passwordHash = await bcryptjs_1.default.hash(password, saltRounds);
        // Create user with proper field mapping
        const userData = {
            name: name.trim(),
            email: email.toLowerCase(),
            password_hash: passwordHash,
            level: 1,
            exp: 0,
            max_exp: 100,
            avatar_data: JSON.stringify({
                headType: 'default',
                hairColor: '#8B4513',
                skinColor: '#FDBCB4',
                outfit: 'casual',
                accessories: [],
            }),
        };
        const user = await User_1.default.create(userData);
        // Generate JWT token
        const token = (0, auth_1.generateToken)({
            userId: user.id,
            email: user.email,
        });
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                token,
                user: formatUserResponse(user),
                expiresIn: process.env.JWT_EXPIRES_IN || '24h',
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Login endpoint
router.post('/login', validateLogin, async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            throw new errorHandler_1.AppError('Validation failed', 400, 'VALIDATION_ERROR');
        }
        const { email, password } = req.body;
        // Find user by email
        const user = await User_1.default.findOne({ where: { email: email.toLowerCase() } });
        if (!user) {
            throw new errorHandler_1.AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
        }
        // Verify password
        const isValidPassword = await bcryptjs_1.default.compare(password, user.password_hash);
        if (!isValidPassword) {
            throw new errorHandler_1.AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
        }
        // Update user's last login
        await user.update({ updated_at: new Date() });
        // Generate JWT token
        const token = (0, auth_1.generateToken)({
            userId: user.id,
            email: user.email,
        });
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: formatUserResponse(user),
                expiresIn: process.env.JWT_EXPIRES_IN || '24h',
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Logout endpoint (optional - mainly for client-side token removal)
router.post('/logout', (req, res) => {
    res.json({
        success: true,
        message: 'Logged out successfully',
    });
});
// Token refresh endpoint
router.post('/refresh', async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            throw new errorHandler_1.AppError('Refresh token is required', 400, 'MISSING_REFRESH_TOKEN');
        }
        // For now, we'll implement a simple token refresh
        // In production, you might want to use separate refresh tokens
        const token = (0, auth_1.generateToken)({
            userId: req.body.userId,
            email: req.body.email,
        });
        res.json({
            success: true,
            message: 'Token refreshed successfully',
            data: {
                token,
                expiresIn: process.env.JWT_EXPIRES_IN || '24h',
            },
        });
    }
    catch (error) {
        next(error);
    }
});
// Password reset request endpoint
router.post('/forgot-password', [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            throw new errorHandler_1.AppError('Validation failed', 400, 'VALIDATION_ERROR');
        }
        const { email } = req.body;
        const user = await User_1.default.findOne({ where: { email: email.toLowerCase() } });
        // Always return success for security reasons (don't reveal if email exists)
        res.json({
            success: true,
            message: 'If an account with that email exists, a password reset link has been sent.',
        });
        // TODO: Implement actual password reset email sending
        if (user) {
            console.log(`Password reset requested for user: ${user.email}`);
            // Generate reset token and send email
        }
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map