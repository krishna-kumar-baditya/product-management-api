const router = require("express").Router();
const CategoryController = require("../controllers/category.controller");
const FileUploader = require('../helper/fileUploader')
const fileUpload = new FileUploader({
    folderName : "uploads/category-image",
    supportedFiles : ["image/png","image/jpeg","image/jpg"],
    fileSize : 1024 * 1024 * 2
})

router.post("/create-category",fileUpload.upload().single('image'), CategoryController.createCategory);
router.get("/category-lists", CategoryController.categoryLists);
router.get("/category/:id", CategoryController.category);
router.put("/category-update/:id",fileUpload.upload().single('image'), CategoryController.categoryUpdate);
router.delete("/category-delete/:id", CategoryController.categoryDelete);
module.exports = router;
