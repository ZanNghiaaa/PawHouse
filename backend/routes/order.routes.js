const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controller");
const {protectRoute} = require("../middlewares/auth");

//User area
router.get("/vnpay_return", orderController.returnUrl);

router.post(
  "/create",
  ...protectRoute(["customer", "admin", "staff"]),
  orderController.createOrder
);
router.get(
  "/my",
  ...protectRoute(["customer", "admin", "staff"]),
  orderController.getMyOrders
);

//Admin area
router.get("/admin/all", ...protectRoute(["admin"]), orderController.getAllOrders);
router.get(
  "/admin/search",
  ...protectRoute(["admin"]),
  orderController.searchOrders
);

router.patch(
  "/:id/status",
  ...protectRoute(["admin"]),
  orderController.updateOrderStatus
);
router.patch(
  "/:id/cancel",
  ...protectRoute(["customer", "admin", "staff"]),
  orderController.cancelOrder
);
router.get("/filter", ...protectRoute(["admin"]), orderController.filterOrders);
router.get(
  "/:id/export",
  ...protectRoute(["admin"]),
  orderController.exportOrderBill
);
router.get(
  "/:id",
  ...protectRoute(["customer", "admin", "staff"]),
  orderController.getOrderDetail
);

module.exports = router;
