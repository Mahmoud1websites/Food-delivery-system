import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes";
import usersRoutes from "../modules/users/users.routes";
import addressesRoutes from "../modules/addresses/addresses.routes";
import restaurantsRoutes from "../modules/restaurants/restaurants.routes";
import categoriesRoutes from "../modules/categories/categories.routes";
import menuItemsRoutes from "../modules/menu_items/menu_items.routes";
import ordersRoutes from "../modules/orders/orders.routes";
import orderItemsRoutes from "../modules/order_items/order_items.routes";
import paymentsRoutes from "../modules/payments/payments.routes";
import deliveriesRoutes from "../modules/deliveries/deliveries.routes";
import driverLocationsRoutes from "../modules/driver_locations/driver_locations.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/addresses", addressesRoutes);
router.use("/restaurants", restaurantsRoutes);
router.use("/categories", categoriesRoutes);
router.use("/menu-items", menuItemsRoutes);
router.use("/orders", ordersRoutes);
router.use("/order-items", orderItemsRoutes);
router.use("/payments", paymentsRoutes);
router.use("/deliveries", deliveriesRoutes);
router.use("/driver-locations", driverLocationsRoutes);

export default router;
