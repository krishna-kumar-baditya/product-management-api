const CategoryModel = require("../models/category.model");

class CategoryRepositories {
    async createCategory(data) {
        try {
            const category = await CategoryModel.create(data);
            return category;
        } catch (error) {
            console.error(
                `Error in category repository - createCategory: ${error.message}`
            );
            throw error; // Re-throw so service/controller can handle it
        }
    }
    async categoryExists(id, categoryName) {
        try {
            return await CategoryModel.findOne({
                categoryName,
                isDeleted: false,
                _id: { $ne: id },
            }).lean(); // assuming read-only
        } catch (error) {
            console.error(
                `Error in category repository - category: ${error.message}`
            );
            throw error;
        }
    }
    async categoryExist(categoryName) {
        try {
            return await CategoryModel.findOne({
                categoryName,
                isDeleted: false,
            }).lean(); // assuming read-only
        } catch (error) {
            console.error(
                `Error in category repository - category: ${error.message}`
            );
            throw error;
        }
    }

    async categoryLists() {
        try {
            // Using .lean() for better performance since we're just reading
            return await CategoryModel.find({ isDeleted: false }).lean();
        } catch (error) {
            console.error(
                `Error in category repository - categoryLists: ${error.message}`
            );
            throw error;
        }
    }

    async category(id) {
        try {
            return await CategoryModel.findOne({
                _id: id,
                isDeleted: false,
            }).lean(); // assuming read-only
        } catch (error) {
            console.error(
                `Error in category repository - category: ${error.message}`
            );
            throw error;
        }
    }

    async categoryUpdate(id, data) {
        try {
            const updatedCategory = await CategoryModel.findByIdAndUpdate(
                id, // ✅ Correct: pass ID directly
                data,
                {
                    new: true, // return updated doc
                    runValidators: true, // ensure schema validation
                    context: "query",
                }
            );

            return updatedCategory; // will be null if not found
        } catch (error) {
            console.error(
                `Error in category repository - categoryUpdate: ${error.message}`
            );
            throw error;
        }
    }

    async categoryDelete(id) {
        try {
            const deletedCategory = await CategoryModel.findByIdAndUpdate(
                id,
                { $set: { isDeleted: true } },
                {
                    new: true,
                    runValidators: true,
                }
            );

            return deletedCategory; // null if not found
        } catch (error) {
            console.error(
                `Error in category repository - categoryDelete: ${error.message}`
            );
            throw error;
        }
    }
}

module.exports = new CategoryRepositories();
