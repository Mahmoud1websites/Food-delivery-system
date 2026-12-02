import { z } from "zod";
import { createCrudRouter } from "../crud/crudFactory";

// EDIT the fields to match YOUR categories table columns.
const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
});

export default createCrudRouter({
  table: "categories",
  schema: categorySchema,
  searchColumns: ["name"],
  sortable: ["name"],
});
