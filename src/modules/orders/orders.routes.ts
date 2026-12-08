import { createCrudRouter } from "../crud/crudFactory";
import { orderSchema } from "../../validation/orders.schema";

export default createCrudRouter({
  table: "orders",
  schema: orderSchema,
  searchColumns: ["status"],
  sortable: ["created_at", "total_amount", "status", "customer_id", "restaurant_id"],
});
