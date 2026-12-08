import { createCrudRouter } from "../crud/crudFactory";
import { paymentSchema } from "../../validation/payments.schema";

export default createCrudRouter({
  table: "payments",
  schema: paymentSchema,
  searchColumns: ["method", "status"],
  sortable: ["amount", "paid_at", "status", "order_id"],
});
