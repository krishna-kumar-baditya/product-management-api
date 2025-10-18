const FileDeleter = require("../helper/deleteFile");
const UserRepository = require("../repository/user.repositories");
const { updateUserSchema } = require("../validators/user.validator");
const fileDeleter = new FileDeleter("uploads/profile");

class UserController {
    async getProfile(req, res) {
        try {
            const { id: userId } = req.params;
            const data = await UserRepository.getProfile(userId);
            if (!data) {
                return res.status(404).send({
                    status: 404,
                    message: "profile not found or maybe deleted",
                });
            } else {
                return res.status(200).send({
                    status: 200,
                    data,
                    message: "profile detail fetch successfully",
                });
            }
        } catch (error) {
            return res.status(500).send({
                status: 500,
                message: `error in getProfile of UserRepository due to ${error.message}`,
            });
        }
    }
    async userLists(req, res) {
        try {
            const data = await UserRepository.userLists();
            if (!data) {
                return res.status(404).send({
                    status: 404,
                    message: "users lists is empty",
                });
            } else {
                return res.status(200).send({
                    status: 200,
                    data,
                    message: "profile detail fetch successfully",
                });
            }
        } catch (error) {
            return res.status(500).send({
                status: 500,
                message: `error in userLists of UserRepository due to ${error.message}`,
            });
        }
    }
    async updateUser(req, res) {
        try {
            const { id: userId } = req.params;
            const { error, value } = updateUserSchema.validate(req.body, {
                abortEarly: false,
            });
            if (error) {
                const message = error.details.map((detail) => detail.message);
                if (req.file) {
                    fileDeleter.deleteSingle(req.file.filename);
                }

                return res.status(400).send({
                    status: 400,
                    message: message,
                });
            }
            const { email, name, age } = value ?? {};
            // const hashedPassword = await UserRepository.hashedPassword(
            //     password
            // );
            const isEmailExists = await UserRepository.emailExists(
                email,
                userId
            );
            console.log("isEmailExists ", isEmailExists);
            const currentUser = await UserRepository.findById(userId);
            console.log("currentUser ", currentUser);

            if (!currentUser) {
                return res.status(404).json({
                    success: false,
                    status: 404,

                    message: "user not found or may be deleted",
                });
            }
            if (isEmailExists) {
                if (req.file) fileDeleter.deleteSingle(req.file.filename);
                return res.status(400).send({
                    status: 400,
                    message: "Email is already taken",
                });
            }
            // Detect changes
            // let isChanged = false;
            // console.log("before change ", isChanged);

            let isChanged =
                currentUser.email !== email ||
                currentUser.name !== name ||
                currentUser.age !== age;
            console.log("ischanged ", isChanged);

            let profilePic = currentUser.profilePic;
            // Only delete old and use new if a new file was uploaded
            if (isChanged && req.file) {
                console.log("profilePic before ", profilePic);
                if (profilePic) {
                    fileDeleter.deleteSingle(profilePic); // delete old image
                }
                profilePic = req.file.filename; // assign new filename
                console.log("profilePic after ", profilePic);
            } else if (!isChanged && req.file) {
                fileDeleter.deleteSingle(req.file.filename);
            }

            if (!isChanged) {
                return res.status(304).send({
                    success: false,
                    status: 304,

                    message: "nothing is modified",
                });
            }

            const userObj = {
                email: email ?? currentUser.email,
                name: name ?? currentUser.name,
                age: age ?? currentUser.age,
                profilePic,
                // : profilePic ?? currentUser.profilePic,
            };
            console.log("userObj ", userObj);

            const updatedData = await UserRepository.updateUser(
                userId,
                userObj
            );
            console.log("updatedData ", updatedData);

            if (updatedData) {
                return res.status(200).send({
                    status: 200,
                    message: "update data successfully",
                });
            }
        } catch (error) {
            return res.status(500).send({
                status: 500,
                message: `error in updateUser of UserController due to ${error.message}`,
            });
        }
    }
    async deleteUser(req, res) {
        try {
            const { id: userId } = req.params;
            const deletedData = await UserRepository.deleteUser(userId);
            console.log("deletedData ", deletedData);

            if (deletedData) {
                fileDeleter.deleteSingle(deletedData.profilePic);
                return res.status(204).send({
                    status: 204,
                    data: userId,
                    message: "user delete successfully",
                });
            }
        } catch (error) {
            return res.status(500).send({
                status: 500,
                message: `error in deleteUser of UserRepository due to ${error.message}`,
            });
        }
    }
}
module.exports = new UserController();
