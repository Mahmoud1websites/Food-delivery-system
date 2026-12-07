import { NextFunction, Request, Response } from "express";
import { TokenExpiredError } from "jsonwebtoken";
import { AppError } from "../utils/AppError";
import { COOKIE_NAME, verifyToken } from "../utils/jwt";
import { Role } from "../types/roles";

export const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw new AppError(401, "Authentication required");

  try {
    const payload = verifyToken(token);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (err) {
    if (err instanceof TokenExpiredError) throw new AppError(401, "Token expired, please log in again");
    throw new AppError(401, "Invalid token");
  }
};

export const authorize =
  (...roles: Role[]) =>
    (req: Request, _res: Response, next: NextFunction) => {
      if (!req.user) throw new AppError(401, "Authentication required");
      if (!roles.includes(req.user.role)) throw new AppError(403, "You do not have permission to perform this action");
      next();
    };
