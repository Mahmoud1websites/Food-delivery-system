import { z } from "zod";
import { fk, latitude, longitude, timestamp } from "./common";

export const driverLocationSchema = z
  .object({
    driver_id: fk,
    latitude,
    longitude,
    recorded_at: timestamp.optional(),
  })
  .strict();
