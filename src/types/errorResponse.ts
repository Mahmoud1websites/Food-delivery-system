import type { ErrorDetail } from '../errors/AppError';

/** Every error response of the API has exactly this shape. */
export interface ErrorResponse {
  success: false;
  statusCode: number;
  error: {
    code: string;
    message: string;
    details?: ErrorDetail[];
    stack?: string; // development only
  };
  path: string;
  timestamp: string;
}
