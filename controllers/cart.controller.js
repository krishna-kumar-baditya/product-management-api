const CartRepositories = require("../repository/cart.repositories");

class CartController {
    async addToCart(req, res) {
        try {
            const userId = req.user?._id;
            const { productId, quantity = 1 } = req.body;

            const cart = await CartRepositories.addToCart(
                userId,
                productId,
                parseInt(quantity, 10)
            );
            console.log("cartdata in controller ", cart);

            return res.status(201).json({
                success: true,
                status: 201,
                data: cart,
                message: "Item addedd to cart",
            });
        } catch (error) {
            console.error(
                `Error in Cart Controller - addToCart: ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: `Internal server error. Failed to add item in cart ${error?.message}.`,
            });
        }
    }
    async getCart(req, res) {
        try {
            const userId = req.user?._id;
            console.log(`userId in getCart ${userId}`);

            const cart = await CartRepositories.getCart(userId);
            return res.status(200).json({
                success: true,
                status: 200,
                data: cart,
                message: "succesfully get Item from cart",
            });
        } catch (error) {
            console.error(
                `Error in Cart Controller - getCart: ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: `Internal server error. Failed to get item from cart ${error?.message}.`,
            });
        }
    }
    async updatedCartData(req, res) {
        try {
            const userId = req.user?._id;
            const { productId, quantity = 1 } = req.body;
            const cart = await CartRepositories.updateCart(
                userId,
                productId,
                parseInt(quantity, 10)
            );
            console.log("updatedCartdata in controller ", cart);

            if (!cart) {
                return res.status(404).json({
                    success: false,
                    status: 404,
                    message: "Cart or item not found",
                });
            }
            return res.status(200).json({
                success: true,
                status: 200,

                data: cart,
                message: "Cart item updated",
            });
        } catch (error) {
            console.error(
                `Error in Cart Controller - updatedCarData : ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: `Internal server error. Failed to update item in cart ${error?.message}.`,
            });
        }
    }
    async removeFromCart(req, res) {
        try {
            const userId = req.user?._id;
            const { productId } = req.body;
            const cart = await CartRepositories.removeFromCart(
                userId,
                productId
            );
            console.log("removeFromCart in controller ", cart);

            if (!cart) {
                return res.status(404).json({
                    success: false,
                    status: 404,
                    message: "Item not found in cart",
                });
            }
            return res.status(200).json({
                success: true,
                status: 200,

                data: cart,
                message: "Item removed from cart",
            });
        } catch (error) {
            console.error(
                `Error in Cart Controller - removeFromCart : ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: `Internal server error. Failed to remove item in cart ${error?.message}.`,
            });
        }
    }
    async clearCart(req, res) {
        try {
            const userId = req.user?._id;
            const cart = await CartRepositories.clearCart(userId);
            console.log("clearCart in controller ", cart);

            if (!cart) {
                return res.status(404).json({
                    success: false,
                    status: 404,
                    message: "Item not found in cart",
                });
            }
            return res.status(200).json({
                success: true,
                status: 200,

                data: cart,
                message: "Item removed from cart",
            });
        } catch (error) {
            console.error(
                `Error in Cart Controller - clearCart : ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: `Internal server error. Failed to clear item in cart ${error?.message}.`,
            });
        }
    }
}
module.exports = new CartController();
