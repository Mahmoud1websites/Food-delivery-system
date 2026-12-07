import type { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Forwards errors from async controllers to the error handler.
 * Required on Express 4. On Express 5 it is optional (Express 5 does this itself).
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
