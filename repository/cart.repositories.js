const CartModel = require("../models/cart.model");
const ProductModel = require("../models/product.model");
const mongoose = require("mongoose");
class CartRepositories {
    async addToCart(userId, productId, quantity = 1) {
        try {
            console.log("typeof quantity ", typeof quantity);

            let cart = await CartModel.findOne({
                user: userId,
                isDeleted: false,
            });
            const product = await ProductModel.findById(productId);
            if (!product) throw new Error("Product Not Found");
            if (!cart) {
                cart = await CartModel.create({
                    user: userId,
                    items: [],
                    totalAmount: 0,
                });
            }
            const itemIndex = cart.items.findIndex(
                (item) => item.product.toString() === productId
            );
            if (itemIndex > -1) {
                cart.items[itemIndex].quantity += quantity;
            } else {
                cart.items.push({
                    product: productId,
                    quantity,
                    priceAtTime: product?.price,
                });
            }
            // Recalculate Total
            cart.totalAmount = cart.items.reduce(
                (sum, item) => sum + item.priceAtTime * item.quantity,
                0
            );
            await cart.save();
            let addToCartData = await CartModel.aggregate([
                {
                    $match: {
                        _id: new mongoose.Types.ObjectId(cart._id),
                        isDeleted: false,
                    },
                },
                { $unwind: "$items" },

                {
                    $lookup: {
                        from: "products",
                        let: {
                            pid: "$items.product",
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$isDeleted", false] },
                                            { $eq: ["$_id", "$$pid"] },
                                        ],
                                    },
                                },
                            },
                            {
                                $project: {
                                    name: 1,
                                    price: 1,
                                    images: 1,
                                    weight: 1,
                                    type: 1,
                                    origin: 1,
                                    roastLevel: 1,
                                    inStock: 1,
                                },
                            },
                        ],
                        as: "items.productDetails",
                    },
                },

                { $unwind: "$items.productDetails" },
                // Step 5: Reconstruct the cart by grouping back into array
                {
                    $group: {
                        _id: "$_id",
                        user: { $first: "$user" },
                        totalAmount: { $first: "$totalAmount" },
                        createdAt: { $first: "$createdAt" },
                        updatedAt: { $first: "$updatedAt" },
                        items: {
                            $push: {
                                product: "$items.product",
                                quantity: "$items.quantity",
                                priceAtTime: "$items.priceAtTime",
                                productDetails: "$items.productDetails",
                            },
                        },
                    },
                },

                // Step 6: Optional - project only needed fields
                {
                    $project: {
                        _id: 1,
                        user: 1,
                        totalAmount: 1,
                        createdAt: 1,
                        updatedAt: 1,
                        items: 1,
                    },
                },
            ]);
            console.log("cartItem in repo ", JSON.stringify(addToCartData));

            return addToCartData;
        } catch (error) {
            console.warn(
                `Error in CartRepositories of addToCart : ${error?.message}`
            );

            throw error;
        }
    }
    // get user Specific cart
    async getCart(userId) {
        try {
            let cart = await CartModel.aggregate([
                // 1st stage match userId
                {
                    $match: {
                        user: new mongoose.Types.ObjectId(userId),
                        isDeleted: false,
                    },
                },
                // 2nd satge destructure $items in the cart
                { $unwind: "$items" },
                // 3rd stage join with item.product
                {
                    $lookup: {
                        from: "products",
                        let: {
                            pid: "$items.product",
                        },
                        pipeline: [
                            // 1st stage
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$isDeleted", false] },
                                            { $eq: ["$_id", "$$pid"] },
                                        ],
                                    },
                                },
                            },
                            // 2nd stage
                            {
                                $project: {
                                    name: 1,
                                    price: 1,
                                    images: 1,
                                    weight: 1,
                                    type: 1,
                                    origin: 1,
                                    roastLevel: 1,
                                    inStock: 1,
                                },
                            },
                        ],
                        as: "items.productDetails",
                    },
                },
                // 4th stage
                { $unwind: "$items.productDetails" },
                // 5th stage
                {
                    $group: {
                        _id: "$_id",
                        user: { $first: "$user" },
                        totalAmount: { $first: "$totalAmount" },
                        createdAt: { $first: "$createdAt" },
                        updatedAt: { $first: "$updatedAt" },
                        items: {
                            $push: {
                                product: "$items.product",
                                quantity: "$items.quantity",
                                priceAtTime: "$items.priceAtTime",
                                productDetails: "$items.productDetails",
                            },
                        },
                    },
                },

                // Step 6: Optional - project only needed fields
                {
                    $project: {
                        _id: 1,
                        user: 1,
                        totalAmount: 1,
                        createdAt: 1,
                        updatedAt: 1,
                        items: 1,
                    },
                },
            ]);
            console.log("get cart ", cart);

            return cart;
        } catch (error) {
            console.warn(
                `Error in CartRepositories of getCart : ${error?.message}`
            );

            throw error;
        }
    }
    async updateCart(userId, productId, quantity) {
        try {
            const cart = await CartModel.findOne({
                user: userId,
                isDeleted: false,
            });
            if (!cart) return null;
            const itemIndex = await cart.items.findIndex(
                (item) => item.product.toString() === productId
            );
            if (itemIndex === -1) return null;
            if (quantity <= 0) {
                cart.items.splice(itemIndex, 1);
            } else {
                cart.items[itemIndex].quantity = quantity;
            }
            cart.totalAmount = cart.items.reduce(
                (sum, item) => sum + item.priceAtTime * item.quantity,
                0
            );
            await cart.save();
            let updatedCartData = await CartModel.aggregate([
                {
                    $match: {
                        _id: new mongoose.Types.ObjectId(cart._id),
                        isDeleted: false,
                    },
                },
                { $unwind: "$items" },

                {
                    $lookup: {
                        from: "products",
                        let: {
                            pid: "$items.product",
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$isDeleted", false] },
                                            { $eq: ["$_id", "$$pid"] },
                                        ],
                                    },
                                },
                            },
                            {
                                $project: {
                                    name: 1,
                                    price: 1,
                                    images: 1,
                                    weight: 1,
                                    type: 1,
                                    origin: 1,
                                    roastLevel: 1,
                                    inStock: 1,
                                },
                            },
                        ],
                        as: "items.productDetails",
                    },
                },

                { $unwind: "$items.productDetails" },
                // Step 5: Reconstruct the cart by grouping back into array
                {
                    $group: {
                        _id: "$_id",
                        user: { $first: "$user" },
                        totalAmount: { $first: "$totalAmount" },
                        createdAt: { $first: "$createdAt" },
                        updatedAt: { $first: "$updatedAt" },
                        items: {
                            $push: {
                                product: "$items.product",
                                quantity: "$items.quantity",
                                priceAtTime: "$items.priceAtTime",
                                productDetails: "$items.productDetails",
                            },
                        },
                    },
                },

                // Step 6: Optional - project only needed fields
                {
                    $project: {
                        _id: 1,
                        user: 1,
                        totalAmount: 1,
                        createdAt: 1,
                        updatedAt: 1,
                        items: 1,
                    },
                },
            ]);
            console.log("cartItem in repo ", JSON.stringify(updatedCartData));

            return updatedCartData;
        } catch (error) {
            console.warn(
                `Error in CartRepositories of getCart : ${error?.message}`
            );

            throw error;
        }
    }
    async removeFromCart(userId, productId) {
        try {
            const cart = await CartModel.findOne({
                user: userId,
                isDeleted: false,
            });
            if (!cart) return null;

            const itemIndex = cart.items.findIndex(
                (item) => item.product.toString() === productId
            );
            if (itemIndex === -1) return null;

            cart.items.splice(itemIndex, 1);
            cart.totalAmount = cart.items.reduce(
                (sum, item) => sum + item.priceAtTime * item.quantity,
                0
            );
            await cart.save();
            return cart;
        } catch (error) {
            console.error(
                `Error in CartRepositories - removeFromCart: ${error.message}`
            );
            throw error;
        }
    }

    async clearCart(userId) {
        try {
            const cart = await CartModel.findOne({
                user: userId,
                isDeleted: false,
            });
            if (cart) {
                cart.items = [];
                cart.totalAmount = 0;
                await cart.save();
            }
            return cart
        } catch (error) {
            console.error(
                `Error in CartRepositories - clearCart: ${error.message}`
            );
            throw error;
        }
    }
}

module.exports = new CartRepositories();
