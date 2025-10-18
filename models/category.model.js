const mongoose = require("mongoose");
const CategorySchema = new mongoose.Schema(
    {
        categoryName: {
            type: String,
            required: [true, "Category name is required"],
            trim: true,
            unique: true,
        },
        description: {
            type: String,
            trim: true,
            maxlength: 200,
        },
        image: {
            type: String,
            default: null,
        },
        // parentCategory: {
        //     type: mongoose.Schema.Types.ObjectId,
        //     ref: "category",
        //     default: null,
        // },
        isActive: {
            type: Boolean,
            default: true,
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
const CategoryModel = new mongoose.model("category", CategorySchema);
module.exports = CategoryModel;
