import { createCrudRouter } from "../crud/crudFactory";
import { deliverySchema } from "../../validation/deliveries.schema";

export default createCrudRouter({
  table: "deliveries",
  schema: deliverySchema,
  searchColumns: ["status"],
  sortable: ["status", "assigned_at", "delivered_at", "driver_fee", "order_id"],
});
