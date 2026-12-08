import { z } from "zod";
import { bool, fk, imageUrl, positiveMoney, shortText } from "./common";

export const menuItemSchema = z
  .object({
    category_id: fk,
    name: shortText(2, 120),
    description: z.string().trim().max(1000).optional(),
    price: positiveMoney,
    image_url: imageUrl.optional(),
    is_available: bool.optional(),
  })
  .strict();
