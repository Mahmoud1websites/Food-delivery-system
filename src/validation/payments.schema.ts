import { z } from "zod";
import { fk, nullableTimestamp, positiveMoney, PAYMENT_METHOD, PAYMENT_STATUS } from "./common";

export const paymentSchema = z
  .object({
    order_id: fk,
    method: z.enum(PAYMENT_METHOD).optional(),
    status: z.enum(PAYMENT_STATUS).optional(),
    amount: positiveMoney,
    paid_at: nullableTimestamp.optional(),
  })
  .strict();
