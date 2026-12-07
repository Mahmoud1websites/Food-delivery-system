import type { ErrorRequestHandler } from 'express';
import { normalizeError } from '../errors/normalizeError';
import { ErrorCodes } from '../errors/errorCodes';
import type { ErrorResponse } from '../types/errorResponse';

/**
 * Central error handler. Must be registered LAST in app.ts (after all routes).
 */
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // If a response is already streaming, let Express close the connection
  if (res.headersSent) {
    next(err);
    return;
  }

  const isProduction = process.env.NODE_ENV === 'production';
  const appError = normalizeError(err);
  const hideInternals = isProduction && !appError.isOperational;

  if (appError.statusCode >= 500) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  }

  const body: ErrorResponse = {
    success: false,
    statusCode: appError.statusCode,
    error: {
      code: hideInternals ? ErrorCodes.INTERNAL_SERVER_ERROR : appError.code,
      message: hideInternals ? 'Something went wrong, please try again later' : appError.message,
      ...(appError.details && !hideInternals ? { details: appError.details } : {}),
      ...(!isProduction && err instanceof Error && err.stack ? { stack: err.stack } : {}),
    },
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  };

  res.status(appError.statusCode).json(body);
};
