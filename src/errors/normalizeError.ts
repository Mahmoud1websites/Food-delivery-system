import { ZodError } from 'zod';
import { JsonWebTokenError, NotBeforeError, TokenExpiredError } from 'jsonwebtoken';
import { AppError } from './AppError';
import { ErrorCodes } from './errorCodes';
import { isConnectionError, isPostgresError, mapDatabaseError } from './databaseErrors';

/**
 * Turns ANY thrown value into an AppError, so the error handler
 * always produces the same response shape.
 */
export function normalizeError(err: unknown): AppError {
  // 1. Our own errors
  if (err instanceof AppError) return err;

  // 2. Zod validation errors (body, params, query)
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.map(String).join('.') || undefined,
      message: issue.message,
    }));
    return new AppError('Validation failed', 400, ErrorCodes.VALIDATION_ERROR, details);
  }

  // 3. JWT errors (TokenExpiredError extends JsonWebTokenError, so check it first)
  if (err instanceof TokenExpiredError) {
    return new AppError('Your session has expired, please log in again', 401, ErrorCodes.TOKEN_EXPIRED);
  }
  if (err instanceof JsonWebTokenError || err instanceof NotBeforeError) {
    return new AppError('Invalid authentication token', 401, ErrorCodes.TOKEN_INVALID);
  }

  // 4. PostgreSQL errors
  if (isPostgresError(err)) return mapDatabaseError(err);
  if (isConnectionError(err)) {
    return new AppError('Database is temporarily unavailable', 503, ErrorCodes.SERVICE_UNAVAILABLE);
  }

  if (typeof err === 'object' && err !== null) {
    const { type, status, statusCode, message } = err as {
      type?: unknown;
      status?: unknown;
      statusCode?: unknown;
      message?: unknown;
    };

    // 5. express.json() errors
    if (type === 'entity.parse.failed') {
      return new AppError('Request body contains invalid JSON', 400, ErrorCodes.INVALID_JSON);
    }
    if (type === 'entity.too.large') {
      return new AppError('Request body is too large', 413, ErrorCodes.PAYLOAD_TOO_LARGE);
    }

    // 6. Other libraries that attach a 4xx status (http-errors, multer, ...)
    const httpStatus = typeof status === 'number' ? status : typeof statusCode === 'number' ? statusCode : undefined;
    if (httpStatus !== undefined && httpStatus >= 400 && httpStatus < 500) {
      return new AppError(typeof message === 'string' ? message : 'Bad request', httpStatus, ErrorCodes.BAD_REQUEST);
    }
  }

  // 7. Anything else is a bug
  return new AppError('Internal server error', 500, ErrorCodes.INTERNAL_SERVER_ERROR, undefined, false);
}
