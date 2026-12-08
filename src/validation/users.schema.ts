import { z } from "zod";
import { email, phone, shortText } from "./common";
import { ROLES } from "../types/roles";

export const userSchema = z
  .object({
    full_name: shortText(2, 100),
    phone,
    email: email.optional(),
    role: z.enum(ROLES),
  })
  .strict();
