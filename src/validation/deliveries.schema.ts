import { z } from "zod";
import { fk, money, nullableTimestamp, DELIVERY_STATUS } from "./common";

export const deliverySchema = z
  .object({
    order_id: fk,
    driver_id: fk.nullable().optional(),
    status: z.enum(DELIVERY_STATUS).optional(),
    assigned_at: nullableTimestamp.optional(),
    picked_up_at: nullableTimestamp.optional(),
    delivered_at: nullableTimestamp.optional(),
    driver_fee: money.optional(),
  })
  .strict();
