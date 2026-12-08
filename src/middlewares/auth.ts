import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import { Role } from "../types/roles";

export const COOKIE_NAME = "token";

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new AppError(401, "Authentication required");
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = { id: String(payload.sub), role: payload.role as Role };
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(401, "Token expired, please log in again");
    }
    throw new AppError(401, "Invalid token");
  }
}

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const userHasAllowedRole = req.user && allowedRoles.includes(req.user.role);

    if (!userHasAllowedRole) {
      throw new AppError(403, "You do not have permission to do this");
    }

    next();
  };
}
