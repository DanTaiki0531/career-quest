import { NextFunction, Request, Response } from 'express';

// Custom error interface
export interface CustomError extends Error {
  statusCode?: number;
  isOperational?: boolean;
  code?: string;
}

// Error types
export class AppError extends Error implements CustomError {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly code?: string;

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Conflict') {
    super(message, 409, 'CONFLICT');
  }
}

// Error handler middleware
export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { statusCode = 500, message, stack, code } = err;
  const isDevelopment = process.env.NODE_ENV !== 'production';

  // Log error with context
  const errorContext = {
    message,
    statusCode,
    code,
    method: req.method,
    path: req.path,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    timestamp: new Date().toISOString(),
    body: req.method !== 'GET' ? req.body : undefined,
    params: Object.keys(req.params).length > 0 ? req.params : undefined,
    query: Object.keys(req.query).length > 0 ? req.query : undefined,
  };

  if (statusCode >= 500) {
    console.error('🚨 [SEVERE ERROR]', errorContext);
    if (isDevelopment) {
      console.error('Stack trace:', stack);
    }
  } else if (statusCode >= 400) {
    console.warn('⚠️ [CLIENT ERROR]', errorContext);
  }

  // Prepare error response
  const errorResponse: any = {
    success: false,
    error: {
      message: statusCode < 500 ? message : 'Internal Server Error',
      code: code || 'UNKNOWN_ERROR',
      statusCode,
    },
    timestamp: new Date().toISOString(),
  };

  // Add stack trace in development
  if (isDevelopment && statusCode >= 500) {
    errorResponse.error.stack = stack;
  }

  // Send error response
  res.status(statusCode).json(errorResponse);
};

// 404 handler
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.originalUrl} not found`,
      code: 'ROUTE_NOT_FOUND',
      statusCode: 404,
    },
    timestamp: new Date().toISOString(),
  });
};

// Async error wrapper
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
