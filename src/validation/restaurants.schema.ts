import { z } from "zod";
import { bool, money, phone, shortText } from "./common";

export const restaurantSchema = z
  .object({
    name: shortText(2, 120),
    description: z.string().trim().max(1000).optional(),
    phone,
    delivery_fee: money.optional(),
    is_open: bool.optional(),
  })
  .strict();
