import { NextFunction, Request, Response } from "express";
import { ZodTypeAny } from "zod";

interface Schemas {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

// Throws ZodError on failure -> handled by errorHandler (400)
export const validate = (schemas: Schemas) => (req: Request, _res: Response, next: NextFunction) => {
  if (schemas.body) req.body = schemas.body.parse(req.body);
  if (schemas.params) req.params = schemas.params.parse(req.params) as any;
  if (schemas.query) req.query = schemas.query.parse(req.query) as any;
  next();
};
