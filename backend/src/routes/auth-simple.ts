import bcrypt from 'bcryptjs';
import express, { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { DataTypes, Model } from 'sequelize';
import { generateToken } from '../middleware/auth';

const router = express.Router();

// Simple User interface for authentication
interface UserData {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  level: number;
  exp: number;
}

// Simple User model
class SimpleUser extends Model<UserData> implements UserData {
  public id!: string;
  public email!: string;
  public name!: string;
  public password_hash!: string;
  public level!: number;
  public exp!: number;
}

// Initialize the model when this route is loaded
let isModelInitialized = false;

const initializeUserModel = async () => {
  if (isModelInitialized) return;
  
  const { sequelize } = await import('../config/database-simple');
  
  SimpleUser.init(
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
      password_hash: {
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
};

// Request interfaces
interface RegisterRequest extends Request {
  body: {
    name: string;
    email: string;
    password: string;
  };
}

interface LoginRequest extends Request {
  body: {
    email: string;
    password: string;
  };
}

// Response interfaces
interface AuthResponse {
  success: boolean;
  data?: {
    user: {
      id: string;
      name: string;
      email: string;
      level: number;
      exp: number;
    };
    token: string;
  };
  error?: {
    message: string;
    code: string;
    statusCode: number;
  };
}

// Register route
router.post(
  '/register',
  [
    body('name')
      .isLength({ min: 1, max: 50 })
      .withMessage('Name must be between 1 and 50 characters')
      .isAlphanumeric('en-US', { ignore: ' -_' })
      .withMessage('Name can only contain letters, numbers, spaces, hyphens, and underscores'),
    body('email')
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  ],
  async (req: RegisterRequest, res: Response): Promise<void> => {
    try {
      await initializeUserModel();
      
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Validation error',
            code: 'VALIDATION_ERROR',
            statusCode: 400,
            details: errors.array(),
          },
        } as AuthResponse);
        return;
      }

      const { name, email, password } = req.body;

      // Check if user already exists
      const existingUser = await SimpleUser.findOne({
        where: { email },
      });

      if (existingUser) {
        res.status(409).json({
          success: false,
          error: {
            message: 'User with this email already exists',
            code: 'USER_EXISTS',
            statusCode: 409,
          },
        } as AuthResponse);
        return;
      }

      // Check if username is taken
      const existingUsername = await SimpleUser.findOne({
        where: { name },
      });

      if (existingUsername) {
        res.status(409).json({
          success: false,
          error: {
            message: 'Username is already taken',
            code: 'USERNAME_TAKEN',
            statusCode: 409,
          },
        } as AuthResponse);
        return;
      }

      // Hash password
      const saltRounds = 12;
      const password_hash = await bcrypt.hash(password, saltRounds);

      // Create new user
      const newUser = await SimpleUser.create({
        name,
        email,
        password_hash,
        level: 1,
        exp: 0,
      } as UserData);

      // Generate JWT token
      const token = generateToken({
        userId: newUser.id,
        email: newUser.email,
      });

      // Return success response
      res.status(201).json({
        success: true,
        data: {
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            level: newUser.level,
            exp: newUser.exp,
          },
          token,
        },
      } as AuthResponse);
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Internal server error during registration',
          code: 'INTERNAL_ERROR',
          statusCode: 500,
        },
      } as AuthResponse);
    }
  }
);

// Login route
router.post(
  '/login',
  [
    body('email')
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
  ],
  async (req: LoginRequest, res: Response): Promise<void> => {
    try {
      await initializeUserModel();
      
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Validation error',
            code: 'VALIDATION_ERROR',
            statusCode: 400,
            details: errors.array(),
          },
        } as AuthResponse);
        return;
      }

      const { email, password } = req.body;

      // Find user by email
      const user = await SimpleUser.findOne({
        where: { email },
      });

      if (!user) {
        res.status(401).json({
          success: false,
          error: {
            message: 'Invalid email or password',
            code: 'INVALID_CREDENTIALS',
            statusCode: 401,
          },
        } as AuthResponse);
        return;
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      if (!isValidPassword) {
        res.status(401).json({
          success: false,
          error: {
            message: 'Invalid email or password',
            code: 'INVALID_CREDENTIALS',
            statusCode: 401,
          },
        } as AuthResponse);
        return;
      }

      // Generate JWT token
      const token = generateToken({
        userId: user.id,
        email: user.email,
      });

      // Return success response
      res.status(200).json({
        success: true,
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            level: user.level,
            exp: user.exp,
          },
          token,
        },
      } as AuthResponse);
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: {
          message: 'Internal server error during login',
          code: 'INTERNAL_ERROR',
          statusCode: 500,
        },
      } as AuthResponse);
    }
  }
);

// Logout route (optional - can be handled client-side)
router.post('/logout', (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export default router;
