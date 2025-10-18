const router = require("express").Router();
const UserController = require("../controllers/user.controller");
const FileUploader = require("../helper/fileUploader");
const authCheck = require("../middlewares/auth.middleware")();
const roleCheck = require("../middlewares/role.middleware");

const fileUpload = new FileUploader({
    folderName: "uploads",
    supportedFiles: ["image/png", "image/jpeg", "image/jpg"],
    fileSize: 1024 * 1024 * 2,
});
router.get(
    "/profile/:id",
    authCheck.authenticateAPI,
    // ,roleCheck('admin','user')
    UserController.getProfile
);
router.get(
    "/user-lists",
    authCheck.authenticateAPI,
    // ,roleCheck('admin')
    UserController.userLists
);
router.post(
    "/update/:id",
    authCheck.authenticateAPI,
    // ,roleCheck('admin','user')
    fileUpload.upload().single("profilePic"),
    UserController.updateUser
);
router.post(
    "/delete/:id",
    authCheck.authenticateAPI,
    // ,roleCheck('admin','user')
    UserController.deleteUser
);
// router.post('/change-password',authCheck.authenticateAPI,UserController.changePassword)

module.exports = router;
