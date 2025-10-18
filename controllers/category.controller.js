const FileDeleter = require("../helper/deleteFile");
const CategoryRepositories = require("../repository/category.repositories");
const fileDeleter = new FileDeleter("uploads/category-image");

class CategoryController {
    async createCategory(req, res) {
        try {
            const { categoryName, description } = req.body;

            if (!categoryName) {
                return res.status(400).json({
                    success: false,
                    status: 400,
                    message: "Enter a valid category name",
                });
            }
            const image = req.file ? req.file.filename : null;
            let isCategoryExists = await CategoryRepositories.categoryExist(
                categoryName
            );
            if (isCategoryExists) {
                fileDeleter.deleteSingle(image);

                return res.status(400).json({
                    success: false,
                    status: 400,
                    message: "Category already exists",
                });
            }

            const dataObj = {
                categoryName,
                description,
                image,
            };

            const savedData = await CategoryRepositories.createCategory(
                dataObj
            );

            return res.status(201).json({
                success: true,
                status: 201,
                data: savedData,
                message: "Category created successfully",
            });
        } catch (error) {
            fileDeleter.deleteSingle(req.file.filename);
            console.error(
                `Error in Category Controller - createCategory: ${error.message}`
            );

            // Handle duplicate key error (MongoDB duplicate index)
            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    status: 409,
                    message: "Category with this name already exists",
                });
            }

            return res.status(500).json({
                success: false,
                status: 500,
                message: `Internal server error. Failed to create category ${error?.message}.`,
            });
        }
    }

    async categoryLists(req, res) {
        try {
            const data = await CategoryRepositories.categoryLists();

            return res.status(200).json({
                success: true,
                status: 200,
                data: data || [],
                message:
                    data && data.length > 0
                        ? "Category lists fetched successfully"
                        : "No categories found",
            });
        } catch (error) {
            console.error(
                `Error in Category Controller - categoryLists: ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: `Internal server error. Failed to category lists  ${error?.message}.`,
            });
        }
    }

    async category(req, res) {
        try {
            const { id } = req.params;
            const categoryData = await CategoryRepositories.category(id);

            if (!categoryData) {
                return res.status(404).json({
                    success: false,
                    status: 404,
                    message: "Category not found",
                });
            }

            return res.status(200).json({
                success: true,
                status: 200,
                data: categoryData,
                message: "Category fetched successfully",
            });
        } catch (error) {
            console.error(
                `Error in Category Controller - category: ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: `Internal server error. Failed to fetch category ${error?.message}.`,
            });
        }
    }

    async categoryUpdate(req, res) {
        try {
            const { id } = req.params;
            const { categoryName } = req.body;

            if (!categoryName) {
                return res.status(400).json({
                    success: false,
                    status: 400,
                    message: "Enter a valid category name",
                });
            }
            const categoryData = await CategoryRepositories.category(id);

            if (!categoryData) {
                return res.status(404).json({
                    success: false,
                    status: 404,
                    message: "Category not found",
                });
            }

            let isCategoryExists = await CategoryRepositories.categoryExists(
                id,
                categoryName
            );
            if (isCategoryExists) {
                return res.status(400).json({
                    success: false,
                    status: 400,
                    message: "Category already exists",
                });
            }
            const updatedData = await CategoryRepositories.categoryUpdate(
                id,
                req.body
            );
            console.log("updatedData : ", updatedData);

            if (!updatedData) {
                return res.status(404).json({
                    success: false,
                    status: 404,
                    message: "Category not found or already deleted",
                });
            }

            return res.status(200).json({
                success: true,
                status: 200,
                data: updatedData,
                message: "Category updated successfully",
            });
        } catch (error) {
            console.error(
                `Error in Category Controller - categoryUpdate: ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: "Internal server error. Failed to update category.",
            });
        }
    }

    async categoryDelete(req, res) {
        try {
            const { id } = req.params;
            const categoryData = await CategoryRepositories.category(id);

            if (!categoryData) {
                return res.status(404).json({
                    success: false,
                    status: 404,
                    message: "Category not found",
                });
            }

            const deletedData = await CategoryRepositories.categoryDelete(id);

            if (!deletedData) {
                return res.status(404).json({
                    success: false,
                    status: 404,
                    message: "Category not found or already deleted",
                });
            }

            return res.status(200).json({
                success: true,
                status: 200,
                data: deletedData,
                message: "Category deleted successfully",
            });
        } catch (error) {
            console.error(
                `Error in Category Controller - categoryDelete: ${error.message}`
            );
            return res.status(500).json({
                success: false,
                status: 500,
                message: "Internal server error. Failed to delete category.",
            });
        }
    }
}

module.exports = new CategoryController();
