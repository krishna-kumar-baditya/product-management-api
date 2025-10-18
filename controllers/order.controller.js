const OrderRepositories = require("../repository/order.repositories");
class OrderController {
    /**
     * Create new order from cart
     */
    async createOrder(req, res) {
        try {
            const userId = req.user?._id;
            const { shippingAddress, paymentMethod } = req.body;

            // Validation
            if (!shippingAddress || !paymentMethod) {
                return res.status(400).json({
                    success: false,
                    status: 400,

                    message: "Shipping address and payment method are required",
                });
            }

            const order = await OrderRepositories.createOrder(
                userId,
                shippingAddress,
                paymentMethod
            );

            return res.status(201).json({
                success: true,
                status: 201,

                order,
                message: "Order placed successfully",
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                status: 500,

                message: "Failed to place order",
                error: error.message,
            });
        }
    }

    /**
     * Get all orders of logged-in user
     */
    async getUserOrders(req, res) {
        try {
            const userId = req.user?._id;
            const orders = await OrderRepositories.getUserOrders(userId);

            return res.status(200).json({
                success: true,
                status: 200,

                orders,
                message: orders.length ? "Orders fetched" : "No orders found",
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                status: 500,

                message: "Failed to fetch orders",
                error: error.message,
            });
        }
    }

    /**
     * Get single order by ID
     */
    async getOrderById(req, res) {
        try {
            const userId = req.user?._id;
            const { id } = req.params;

            const order = await OrderRepositories.getOrderById(id, userId);
            if (!order) {
                return res.status(404).json({
                    success: false,
                    status: 404,

                    message: "Order not found",
                });
            }

            return res.status(200).json({
                success: true,
                status: 200,

                order,
                message: "Order fetched successfully",
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                status: 500,
                message: "Failed to fetch order",
                error: error.message,
            });
        }
    }
}

module.exports = new OrderController();
