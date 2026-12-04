import type { RequestHandler } from 'express';
import { NotFoundError } from '../errors/httpErrors';
import { ErrorCodes } from '../errors/errorCodes';

/** Catches requests to routes that don't exist. Register after all routes, before errorHandler. */
export const notFound: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`, ErrorCodes.ROUTE_NOT_FOUND));
};
