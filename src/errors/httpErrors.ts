import { AppError, type ErrorDetail } from './AppError';
import { ErrorCodes, type ErrorCode } from './errorCodes';

export class BadRequestError extends AppError {
  constructor(message = 'Bad request', details?: ErrorDetail[], code: ErrorCode = ErrorCodes.BAD_REQUEST) {
    super(message, 400, code, details);
  }
}

export class ValidationError extends AppError {
  constructor(details: ErrorDetail[], message = 'Validation failed') {
    super(message, 400, ErrorCodes.VALIDATION_ERROR, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required', code: ErrorCode = ErrorCodes.UNAUTHORIZED) {
    super(message, 401, code);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You do not have permission to perform this action') {
    super(message, 403, ErrorCodes.FORBIDDEN);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', code: ErrorCode = ErrorCodes.NOT_FOUND) {
    super(message, 404, code);
  }

  /** NotFoundError.resource('Restaurant', 5) -> "Restaurant with id 5 not found" */
  static resource(resource: string, id?: string | number | bigint): NotFoundError {
    return new NotFoundError(id !== undefined ? `${resource} with id ${id} not found` : `${resource} not found`);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict', details?: ErrorDetail[], code: ErrorCode = ErrorCodes.CONFLICT) {
    super(message, 409, code, details);
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'Internal server error') {
    super(message, 500, ErrorCodes.INTERNAL_SERVER_ERROR, undefined, false);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service temporarily unavailable') {
    super(message, 503, ErrorCodes.SERVICE_UNAVAILABLE);
  }
}
