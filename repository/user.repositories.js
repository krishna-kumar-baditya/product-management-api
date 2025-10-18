const UserModel = require("../models/user.model");
class UserRepository {
    // email exists
    async emailExists(email, id) {
        try {
            return await UserModel.findOne({
                _id: { $ne: id },
                email,
                isDeleted: false,
            }).select('-password -otp -otpExpiry -isAdminDeleted ');
        } catch (error) {
            console.log(
                `error in emailexists of userrepo due to :${error.message} `
            );
        }
    }
    async hashedPassword(password) {
        try {
            return await new UserModel().generateHashPassword(password);
        } catch (error) {
            throw error;
        }
    }

    async getProfile(userId) {
        try {
            return await UserModel.findById({ _id: userId, isDeleted: false }).select('-password -otp -otpExpiry -isAdminDeleted ');
        } catch (error) {
            throw error;
        }
    }
    async findById(userId) {
        try {
            return await UserModel.findById({ _id: userId, isDeleted: false }).select('-password -otp -otpExpiry -isAdminDeleted ');
        } catch (error) {
            throw error;
        }
    }
    async userLists() {
        try {
            return await UserModel.find({ isDeleted: false }).select('-password -otp -otpExpiry -isAdminDeleted ');
        } catch (error) {
            throw error;
        }
    }
    async updateUser(id, data) {
        try {
            return await UserModel.findOneAndUpdate(
                { _id: id, isDeleted: false },
                data,
                { new: true }
            ).select('-password -otp -otpExpiry -isAdminDeleted ');
        } catch (error) {
            throw error;
        }
    }
    async deleteUser(id) {
        try {
            return await UserModel.findOneAndUpdate(
                { _id: id },
                {
                    $set: {
                        isDeleted: true,
                    },
                },
                { new: true }
            ).select('-password -otp -otpExpiry -isAdminDeleted ');
        } catch (error) {
            throw error;
        }
    }
}
module.exports = new UserRepository();
