"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimitByUser = exports.requireRole = exports.optionalAuth = exports.authenticateToken = exports.generateToken = exports.verifyToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
const errorHandler_1 = require("./errorHandler");
// Simple User model for authentication (to avoid circular dependencies)
class AuthUser extends sequelize_1.Model {
}
AuthUser.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    email: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    level: {
        type: sequelize_1.DataTypes.INTEGER,
        defaultValue: 1,
    },
    exp: {
        type: sequelize_1.DataTypes.INTEGER,
        defaultValue: 0,
    },
}, {
    sequelize: database_1.default,
    modelName: 'User',
    tableName: 'users',
});
// Token verification utility
const verifyToken = (token) => {
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    try {
        return jsonwebtoken_1.default.verify(token, secret);
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            throw new errorHandler_1.UnauthorizedError('Token has expired');
        }
        else if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            throw new errorHandler_1.UnauthorizedError('Invalid token');
        }
        else {
            throw new errorHandler_1.UnauthorizedError('Token verification failed');
        }
    }
};
exports.verifyToken = verifyToken;
// Token generation utility
const generateToken = (payload) => {
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    return jsonwebtoken_1.default.sign(payload, secret, { expiresIn });
};
exports.generateToken = generateToken;
// Authentication middleware
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            throw new errorHandler_1.UnauthorizedError('Access denied. No authorization header provided.');
        }
        const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/);
        if (!tokenMatch) {
            throw new errorHandler_1.UnauthorizedError('Access denied. Invalid authorization format. Use "Bearer <token>".');
        }
        const token = tokenMatch[1];
        const decoded = (0, exports.verifyToken)(token);
        // Find user by ID from token
        const user = await AuthUser.findByPk(decoded.userId);
        if (!user) {
            throw new errorHandler_1.UnauthorizedError('Access denied. User not found.');
        }
        // Attach user information to request
        req.user = {
            id: user.id,
            email: user.email,
            name: user.name,
            level: user.level,
            exp: user.exp,
        };
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.authenticateToken = authenticateToken;
// Optional authentication middleware (for routes that work with or without auth)
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader) {
            const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/);
            if (tokenMatch) {
                const token = tokenMatch[1];
                const decoded = (0, exports.verifyToken)(token);
                const user = await AuthUser.findByPk(decoded.userId);
                if (user) {
                    req.user = {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        level: user.level,
                        exp: user.exp,
                    };
                }
            }
        }
        next();
    }
    catch (error) {
        // In optional auth, we ignore errors and continue without user
        next();
    }
};
exports.optionalAuth = optionalAuth;
// Role-based authorization middleware
const requireRole = (roles) => {
    return async (req, res, next) => {
        if (!req.user) {
            throw new errorHandler_1.UnauthorizedError('Authentication required');
        }
        // For now, we'll implement a simple level-based role system
        // This can be extended with actual role-based permissions later
        const userLevel = req.user.level;
        const hasPermission = roles.some(role => {
            switch (role) {
                case 'admin':
                    return userLevel >= 50;
                case 'moderator':
                    return userLevel >= 20;
                case 'user':
                    return userLevel >= 1;
                default:
                    return false;
            }
        });
        if (!hasPermission) {
            throw new errorHandler_1.AppError('Insufficient permissions', 403, 'FORBIDDEN');
        }
        next();
    };
};
exports.requireRole = requireRole;
// Rate limiting by user
const rateLimitByUser = (maxRequests, windowMs) => {
    const userRequests = new Map();
    return (req, res, next) => {
        if (!req.user) {
            next();
            return;
        }
        const userId = req.user.id;
        const now = Date.now();
        const userRecord = userRequests.get(userId);
        if (!userRecord || now > userRecord.resetTime) {
            userRequests.set(userId, {
                count: 1,
                resetTime: now + windowMs,
            });
            next();
            return;
        }
        if (userRecord.count >= maxRequests) {
            res.status(429).json({
                success: false,
                error: {
                    message: 'Too many requests from this user',
                    code: 'RATE_LIMIT_EXCEEDED',
                    statusCode: 429,
                    retryAfter: Math.ceil((userRecord.resetTime - now) / 1000),
                },
            });
            return;
        }
        userRecord.count++;
        next();
    };
};
exports.rateLimitByUser = rateLimitByUser;
//# sourceMappingURL=auth.js.map