const ProductModel = require("../models/product.model");
class ProductRepositories {
    async createProduct(data) {
        try {
            return await ProductModel.create(data);
        } catch (error) {
            console.log(
                `Error in Product Repositories of createProduct ${error.message} `
            );
            throw error;
        }
    }
    async productLists() {
        try {
            return await ProductModel.find({ isDeleted: false });
        } catch (error) {
            console.log(
                `Error in Product Repositories of productLists ${error.message} `
            );
            throw error;
        }
    }
    async product(id) {
        try {
            return await ProductModel.findById(id);
        } catch (error) {
            console.log(
                `Error in Product Repositories of product ${error.message} `
            );
            throw error;
        }
    }
    // Example in ProductRepositories.js
    async updateProduct(id, updateData) {
        return await ProductModel.findByIdAndUpdate(
            id,
            updateData ,
            { new: true }
        );
    }
    async softDeleteProduct(id) {
        return await ProductModel.findByIdAndUpdate(
            id,
            { isDeleted: true },
            { new: true }
        );
    }

    async restoreProduct(id) {
        return await ProductModel.findByIdAndUpdate(
            id,
            { isDeleted: false },
            { new: true }
        );
    }
}
module.exports = new ProductRepositories();
