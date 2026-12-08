import { z } from "zod";
import { fk, shortText } from "./common";

export const addressSchema = z
  .object({
    user_id: fk,
    city: shortText(2, 80),
    street: shortText(2, 150),
  })
  .strict();
