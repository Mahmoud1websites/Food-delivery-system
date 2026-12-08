import { z } from "zod";
import { email, phone, shortText } from "./common";

export const registerSchema = z
  .object({
    full_name: shortText(2, 100),
    phone,
    email,
    password: z
      .string({ required_error: "Required" })
      .min(8, "At least 8 characters")
      .max(72, "At most 72 characters")
      .regex(/[A-Za-z]/, "Must contain a letter")
      .regex(/[0-9]/, "Must contain a number"),
  })
  .strict();

export const loginSchema = z
  .object({
    email,
    password: z.string({ required_error: "Required" }).min(1, "Required").max(72),
  })
  .strict();
