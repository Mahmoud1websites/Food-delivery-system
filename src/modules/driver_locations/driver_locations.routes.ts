import { createCrudRouter } from "../crud/crudFactory";
import { driverLocationSchema } from "../../validation/driver_locations.schema";

export default createCrudRouter({
  table: "driver_locations",
  schema: driverLocationSchema,
  sortable: ["recorded_at", "driver_id"],
  writeRoles: ["driver", "admin"],
});
