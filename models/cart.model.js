const mongoose = require("mongoose");
const CartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "product",
        required: true,
    },
    quantity : {
        type : Number,
        required : true,
        min : 1,
        default : 1
    },
    priceAtTime : {
        type : Number,
        required : true
    }
});

const CartSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },
        items: [CartItemSchema],
        totalAmount: {
            type: Number,
            default: 0,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);
const CartModel = new mongoose.model("cart", CartSchema);
module.exports = CartModel;
