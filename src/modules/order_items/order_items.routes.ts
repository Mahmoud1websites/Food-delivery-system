import { createCrudRouter } from "../crud/crudFactory";
import { orderItemSchema } from "../../validation/order_items.schema";

export default createCrudRouter({
  table: "order_items",
  schema: orderItemSchema,
  searchColumns: ["status"],
  sortable: ["order_id", "menu_item_id", "quantity", "unit_price"],
});
