import { z } from "zod";
import { fk, money, positiveMoney, ORDER_STATUS } from "./common";

export const orderSchema = z
  .object({
    customer_id: fk,
    restaurant_id: fk,
    address_id: fk,
    status: z.enum(ORDER_STATUS).optional(),
    subtotal: positiveMoney,
    delivery_fee: money.optional(),
    total_amount: positiveMoney,
  })
  .strict();
