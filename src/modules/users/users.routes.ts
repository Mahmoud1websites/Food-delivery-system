import { createCrudRouter } from "../crud/crudFactory";
import { userSchema } from "../../validation/users.schema";

export default createCrudRouter({
  table: "users",
  schema: userSchema,
  select: ["id", "full_name", "phone", "email", "role"],
  searchColumns: ["full_name", "email", "phone"],
  sortable: ["full_name", "email", "role"],
  readRoles: ["admin"],
  operations: ["list", "get", "update", "delete"],
});
