import { z } from "zod";
import { fk, positiveMoney, ORDER_ITEM_STATUS } from "./common";

export const orderItemSchema = z
  .object({
    order_id: fk,
    menu_item_id: fk,
    quantity: z
      .number({ required_error: "Required", invalid_type_error: "Must be a number" })
      .int("Must be a whole number")
      .min(1, "At least 1")
      .max(100, "At most 100"),
    unit_price: positiveMoney,
    status: z.enum(ORDER_ITEM_STATUS).optional(),
  })
  .strict();
