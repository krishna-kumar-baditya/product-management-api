const OrderModel = require("../models/order.model");
const CartModel = require("../models/cart.model");
const ProductModel = require("../models/product.model");

class OrderRepositories {
  /**
   * Create order from user's cart
   */
  async createOrder(userId, shippingAddress, paymentMethod) {
    try {
      // 1. Get active cart
      const cart = await CartModel.findOne({ user: userId, isDeleted: false }).populate("items.product");
      if (!cart || cart.items.length === 0) {
        throw new Error("Cart is empty");
      }

      // 2. Validate stock for each item
      for (let item of cart.items) {
        const product = item.product;
        if (!product) throw new Error(`Product not found: ${item.product}`);
        if (product.stock < item.quantity) {
          throw new Error(`${product.name} has only ${product.stock} in stock`);
        }
      }

      // 3. Prepare order items (snapshot)
      const orderItems = cart.items.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.priceAtTime,
        image: item.product.images[0],
        weight: item.product.weight,
      }));

      const totalAmount = cart.totalAmount;

      // 4. Create order
      const order = await OrderModel.create({
        user: userId,
        items: orderItems,
        totalAmount,
        shippingAddress,
        paymentMethod,
      });

      // 5. Reduce stock
      for (let item of cart.items) {
        await ProductModel.findByIdAndUpdate(item.product._id, {
          $inc: { stock: -item.quantity },
          $set: { inStock: item.product.stock - item.quantity > 0 },
        });
      }

      // 6. Clear cart
      await CartModel.updateOne({ user: userId }, { items: [], totalAmount: 0 });

      return order;
    } catch (error) {
      console.error(`Error in OrderRepositories.createOrder: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all orders for a user
   */
  async getUserOrders(userId) {
    try {
      return await OrderModel.find({ user: userId, isDeleted: false })
        .sort({ createdAt: -1 })
        .select("-isDeleted -__v");
    } catch (error) {
      console.error(`Error in OrderRepositories.getUserOrders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get single order by ID (must belong to user)
   */
  async getOrderById(orderId, userId) {
    try {
      return await OrderModel.findOne({ _id: orderId, user: userId, isDeleted: false });
    } catch (error) {
      console.error(`Error in OrderRepositories.getOrderById: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new OrderRepositories();