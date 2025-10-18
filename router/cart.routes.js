const router = require("express").Router();
const CartController = require("../controllers/cart.controller");
const authCheck = require("../middlewares/auth.middleware")();

router.post("/addCart", authCheck.authenticateAPI, CartController.addToCart);
router.get("/getCart", authCheck.authenticateAPI, CartController.getCart);
router.post("/updateCart", authCheck.authenticateAPI, CartController.updatedCartData);
router.post("/removeCart", authCheck.authenticateAPI, CartController.removeFromCart);
router.delete("/clearCart", authCheck.authenticateAPI, CartController.clearCart);
module.exports = router;
