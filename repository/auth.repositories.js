const UserModel = require("../models/user.model");
class AuthRepository {
    async createUser(userData) {
        try {
            return await UserModel.create(userData);
        } catch (error) {
            throw error;
        }
    }
    async findById(userId) {
        try {
            return await UserModel.findById(userId).select('-password -otp -isAdminDeleted ');
        } catch (error) {
            throw error;
        }
    }
    async findByEmail(email) {
        try {
            return await UserModel.findOne({
                email,
                isDeleted: false,
            });
        } catch (error) {
            throw error;
        }
    }
    async hashedPassword(password) {
        try {
            return await new UserModel().generateHashPassword(password);
        } catch (error) {
            throw error;
        }
    }
    async markEmailAsVerified(email) {
        try {
            return await UserModel.findOneAndUpdate(
                {
                    email,
                },
                {
                    $set: {
                        isVerified: true,
                        otp: null,
                        otpExpiry: null,
                    },
                },
                {
                    new: true,
                }
            );
        } catch (error) {
            throw error;
        }
    }
    async updateVerificationOtp(email, otp, otpExpiry) {
        try {
            return await UserModel.findOneAndUpdate(
                {
                    email,
                },
                {
                    $set: {
                        otp: otp,
                        otpExpiry: otpExpiry,
                    },
                },
                { new: true }
            );
        } catch (error) {
            throw error;
        }
    }
    async validPassword(inputPassword,storedHashedPassword){
        try {
            return await new UserModel().comparePassword(inputPassword,storedHashedPassword)
        } catch (error) {
            throw error
        }
    }
    async updatePassword(userId,newPassword){
        try {
            return await UserModel.findOneAndUpdate(
                {_id : userId},
                {$set : {
                    password : newPassword
                }},
                {new : true}
            )
        } catch (error) {
            throw error
        }
    }
}
module.exports = new AuthRepository();
