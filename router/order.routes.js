const router = require("express").Router();
const OrderController = require("../controllers/order.controller");
const authCheck = require("../middlewares/auth.middleware")();

router.post("/create", authCheck.authenticateAPI, OrderController.createOrder);
router.get("/my-orders", authCheck.authenticateAPI, OrderController.getUserOrders);
router.get("/:id", authCheck.authenticateAPI, OrderController.getOrderById);

module.exports = router;