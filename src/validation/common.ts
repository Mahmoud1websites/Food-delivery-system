import { z } from "zod";

/* ---------- reusable building blocks ---------- */

// Route param :id  (BIGSERIAL -> positive integer)
export const idParam = z.object({
  id: z.coerce.number({ invalid_type_error: "id must be a number" }).int("id must be an integer").positive("id must be positive"),
});

// Foreign key sent in a body (e.g. restaurant_id)
export const fk = z.number({ required_error: "Required", invalid_type_error: "Must be a number" }).int().positive();

// Query params for every "GET all": ?page=1&limit=10&search=&sortBy=&order=
export const paginationQuery = (sortFields: [string, ...string[]]) =>
  z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().max(100).optional(),
    sortBy: z.enum(sortFields).default(sortFields[0]),
    order: z.enum(["asc", "desc"]).default("asc"),
  });

export const email = z.string().trim().toLowerCase().email("Invalid email format").max(255);

export const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{7,15}$/, "Invalid phone number (7-15 digits, optional leading +)");

// NUMERIC(10,2): >= 0, max 99,999,999.99, at most 2 decimals
export const money = z
  .number({ required_error: "Required", invalid_type_error: "Must be a number" })
  .nonnegative("Cannot be negative")
  .max(99999999.99, "Too large")
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, "At most 2 decimal places");

export const positiveMoney = money.refine((v) => v > 0, "Must be greater than 0");

// timestamps (ISO 8601), e.g. 2026-12-03T10:30:00Z
export const timestamp = z.string().datetime({ offset: true, message: "Must be an ISO 8601 date-time" });

export const shortText = (min: number, max: number) => z.string().trim().min(min).max(max);

/* ---------- allowed status values ----------
   !! Edit these lists so they match the values used in YOUR database/sample data. */
export const ORDER_STATUS = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"] as const;
export const PAYMENT_STATUS = ["pending", "paid", "failed", "refunded"] as const;
export const PAYMENT_METHOD = ["cash", "card"] as const;
export const DELIVERY_STATUS = ["assigned", "picked_up", "delivered", "cancelled"] as const;
export const ORDER_ITEM_STATUS = ["pending", "preparing", "ready"] as const;
 
export const bool = z.boolean(); 

export const imageUrl = z.string().trim().url("Must be a valid URL").max(500);

export const nullableTimestamp = timestamp.nullable();

export const latitude = z
  .number({ required_error: "Required", invalid_type_error: "Must be a number" })
  .min(-90, "Latitude must be between -90 and 90")
  .max(90, "Latitude must be between -90 and 90");

export const longitude = z
  .number({ required_error: "Required", invalid_type_error: "Must be a number" })
  .min(-180, "Longitude must be between -180 and 180")
  .max(180, "Longitude must be between -180 and 180");
