import { z } from "zod";
import { email, phone, shortText } from "./common";

export const registerSchema = z
  .object({
    full_name: shortText(2, 100),
    email,
    phone,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be at most 72 characters")
      .regex(/[A-Za-z]/, "Password must contain a letter")
      .regex(/[0-9]/, "Password must contain a number"),
  })
  .strict(); // unknown fields (e.g. "role") are rejected

export const loginSchema = z
  .object({
    email,
    password: z.string().min(1, "Password is required").max(72),
  })
  .strict();
