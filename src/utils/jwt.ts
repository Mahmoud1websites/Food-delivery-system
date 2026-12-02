import jwt from "jsonwebtoken";
import { Response } from "express";
import { env } from "../config/env";
import { Role } from "../types/roles";

export interface TokenPayload {
  id: number | string;
  role: Role;
}

export const signToken = (payload: TokenPayload) =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN_SECONDS });

export const verifyToken = (token: string) => jwt.verify(token, env.JWT_SECRET) as TokenPayload;

export const COOKIE_NAME = "token";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

export const setAuthCookie = (res: Response, token: string) =>
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: env.JWT_EXPIRES_IN_SECONDS * 1000 });

export const clearAuthCookie = (res: Response) => res.clearCookie(COOKIE_NAME, cookieOptions);
