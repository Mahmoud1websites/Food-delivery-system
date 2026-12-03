import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { clearAuthCookie, setAuthCookie } from "../../utils/jwt";
import * as service from "./auth.service";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { full_name, email, phone, password } = req.body;
  const user = await service.registerUser(full_name, email, phone, password);
  res.status(201).json({ success: true, data: user });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const { user, token } = await service.loginUser(email, password);
  setAuthCookie(res, token);
  res.json({ success: true, data: user });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  clearAuthCookie(res);
  res.json({ success: true, message: "Logged out" });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await service.getUserById(req.user!.id);
  res.json({ success: true, data: user });
});
