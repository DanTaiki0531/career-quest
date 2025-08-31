import { NextFunction, Request, Response } from 'express';

interface CustomError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { statusCode = 500, message, stack } = err;

  const isDevelopment = process.env.NODE_ENV !== 'production';

  // Log error
  console.error(`[ERROR] ${req.method} ${req.path}:`, {
    message,
    statusCode,
    stack: isDevelopment ? stack : undefined,
    body: req.body,
    params: req.params,
    query: req.query,
  });

  // Send error response
  res.status(statusCode).json({
    error: {
      message: statusCode < 500 ? message : 'Internal Server Error',
      statusCode,
      ...(isDevelopment && { stack }),
    },
  });
};
