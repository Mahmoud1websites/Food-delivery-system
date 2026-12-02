import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";

// Postgres error codes -> HTTP
const PG_ERRORS: Record<string, { status: number; message: string }> = {
  "23505": { status: 409, message: "Duplicate value violates a unique constraint" },
  "23503": { status: 409, message: "Operation violates a foreign key constraint (related record missing or still referenced)" },
  "23502": { status: 400, message: "A required field is missing" },
  "23514": { status: 400, message: "Value violates a check constraint" },
  "22P02": { status: 400, message: "Invalid input format" },
};

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  let status = 500;
  let message = "Internal server error";
  let details: unknown;

  if (err instanceof ZodError) {
    status = 400;
    message = "Validation failed";
    details = err.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
  } else if (err instanceof AppError) {
    status = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err?.code && PG_ERRORS[err.code]) {
    status = PG_ERRORS[err.code].status;
    message = PG_ERRORS[err.code].message;
    details = err.detail;
  } else if (err?.type === "entity.parse.failed") {
    status = 400;
    message = "Malformed JSON body";
  } else {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    error: { message, ...(details ? { details } : {}), ...(env.NODE_ENV === "development" && status === 500 ? { stack: err?.stack } : {}) },
  });
};
