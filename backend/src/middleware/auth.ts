import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { DataTypes, Model } from 'sequelize';
import { AppError, UnauthorizedError } from './errorHandler';

// User model interface for authentication
interface UserData {
  id: string;
  email: string;
  name: string;
  level: number;
  exp: number;
}

// Simple User model for authentication (to avoid circular dependencies)
class AuthUser extends Model<UserData> implements UserData {
  public id!: string;
  public email!: string;
  public name!: string;
  public level!: number;
  public exp!: number;
}

// Initialize the model when this module is loaded
let isModelInitialized = false;

const initializeModel = async () => {
  if (isModelInitialized) return;
  
  try {
    const { sequelize } = await import('../config/database');
    
    AuthUser.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        level: {
          type: DataTypes.INTEGER,
          defaultValue: 1,
        },
        exp: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
        },
      },
      {
        sequelize,
        modelName: 'User',
        tableName: 'users',
      }
    );
    
    isModelInitialized = true;
  } catch (error) {
    console.error('Failed to initialize AuthUser model:', error);
    throw error;
  }
};

// JWT payload interface
export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

// Extended request interface with user information
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    level: number;
    exp: number;
  };
}

// Token verification utility
export const verifyToken = (token: string): JWTPayload => {
  const secret = process.env.JWT_SECRET || 'your-secret-key';
  
  try {
    return jwt.verify(token, secret) as JWTPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Token has expired');
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new UnauthorizedError('Invalid token');
    } else {
      throw new UnauthorizedError('Token verification failed');
    }
  }
};

// Token generation utility
export const generateToken = (payload: Omit<JWTPayload, 'iat' | 'exp'>): string => {
  const secret = process.env.JWT_SECRET || 'your-secret-key';
  const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
  
  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
};

// Authentication middleware
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await initializeModel();
    
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      throw new UnauthorizedError('Access denied. No authorization header provided.');
    }

    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/);
    if (!tokenMatch) {
      throw new UnauthorizedError('Access denied. Invalid authorization format. Use "Bearer <token>".');
    }

    const token = tokenMatch[1];
    const decoded = verifyToken(token);

    // Find user by ID from token
    const user = await AuthUser.findByPk(decoded.userId);
    if (!user) {
      throw new UnauthorizedError('Access denied. User not found.');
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
  } catch (error) {
    next(error);
  }
};

// Optional authentication middleware (for routes that work with or without auth)
export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await initializeModel();
    
    const authHeader = req.headers.authorization;
    
    if (authHeader) {
      const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/);
      if (tokenMatch) {
        const token = tokenMatch[1];
        const decoded = verifyToken(token);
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
  } catch (error) {
    // In optional auth, we ignore errors and continue without user
    next();
  }
};

// Role-based authorization middleware
export const requireRole = (roles: string[]) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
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
      throw new AppError('Insufficient permissions', 403, 'FORBIDDEN');
    }

    next();
  };
};

// Rate limiting by user
export const rateLimitByUser = (maxRequests: number, windowMs: number) => {
  const userRequests = new Map<string, { count: number; resetTime: number }>();

  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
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
