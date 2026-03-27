// ============================================================================
// Nebim V3 ERP - Global Error Handler
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { AppError } from '../shared/errors/AppError';
import { HTTP_STATUS, ERROR_CODES } from '../shared/constants';
import { env } from '../config/env';

// ---------------------------------------------------------------------------
// Error response interface
// ---------------------------------------------------------------------------

interface ErrorResponse {
  success: false;
  data: null;
  message: string;
  code: string;
  details?: unknown;
  stack?: string;
}

// ---------------------------------------------------------------------------
// Global error handler
// ---------------------------------------------------------------------------

export function globalErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Default values
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let code = ERROR_CODES.INTERNAL_ERROR;
  let message = 'An unexpected error occurred';
  let details: unknown = undefined;

  // --- AppError (our custom errors) ---
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
    details = err.details;
  }

  // --- Prisma known request errors ---
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        // Unique constraint violation
        const target = (err.meta?.target as string[]) || [];
        statusCode = HTTP_STATUS.CONFLICT;
        code = ERROR_CODES.VALIDATION_DUPLICATE;
        message = `Duplicate value for: ${target.join(', ')}`;
        break;
      }
      case 'P2003': {
        // Foreign key constraint
        statusCode = HTTP_STATUS.BAD_REQUEST;
        code = ERROR_CODES.VALIDATION_FAILED;
        message = 'Related record not found';
        break;
      }
      case 'P2025': {
        // Record not found
        statusCode = HTTP_STATUS.NOT_FOUND;
        code = ERROR_CODES.RESOURCE_NOT_FOUND;
        message = 'Record not found';
        break;
      }
      default: {
        statusCode = HTTP_STATUS.BAD_REQUEST;
        code = ERROR_CODES.DATABASE_ERROR;
        message = 'Database operation failed';
      }
    }
  }

  // --- Prisma validation errors ---
  else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    code = ERROR_CODES.VALIDATION_FAILED;
    message = 'Invalid data provided';
  }

  // --- JSON parse errors ---
  else if (err instanceof SyntaxError && 'body' in err) {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    code = ERROR_CODES.VALIDATION_FAILED;
    message = 'Invalid JSON in request body';
  }

  // --- Build response ---
  const errorResponse: ErrorResponse = {
    success: false,
    data: null,
    message,
    code,
  };

  if (details) {
    errorResponse.details = details;
  }

  // Include stack trace in development
  if (env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
  }

  // Log error
  if (statusCode >= 500) {
    console.error(`[ERROR] ${req.method} ${req.path}`, {
      statusCode,
      code,
      message: err.message,
      stack: err.stack,
    });
  } else if (env.NODE_ENV === 'development') {
    console.warn(`[WARN] ${req.method} ${req.path} → ${statusCode} ${code}: ${message}`);
  }

  res.status(statusCode).json(errorResponse);
}

// ---------------------------------------------------------------------------
// 404 handler (for unmatched routes)
// ---------------------------------------------------------------------------

export function notFoundHandler(
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    data: null,
    message: `Route not found: ${req.method} ${req.path}`,
    code: ERROR_CODES.RESOURCE_NOT_FOUND,
  });
}
