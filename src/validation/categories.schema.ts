import { z } from "zod";
import { fk, shortText } from "./common";

export const categorySchema = z.object({
  restaurant_id: fk,
  name: shortText(2, 80),
}).strict();
