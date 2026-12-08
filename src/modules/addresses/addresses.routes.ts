import { createCrudRouter } from "../crud/crudFactory";
import { addressSchema } from "../../validation/addresses.schema";

export default createCrudRouter({
  table: "addresses",
  schema: addressSchema,
  searchColumns: ["city", "street"],
  sortable: ["city", "street", "user_id"],
});
