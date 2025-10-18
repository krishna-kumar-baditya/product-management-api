const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
// Define the User Schema
const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "name is required"],
            trim: true,
            minlength: [2, "name must be at least 2 characters"],
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            trim: true,
            lowercase: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                "Please enter a valid email address",
            ],
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 6 characters"],
            // select: false, // Don't return password by default
        },
        age: {
            type: Number,
            min: [0, "Age must be a positive number"],
            max: [150, "That age seems unrealistic"],
        },
        profilePic: {
            type: String,
            default: null,
        },
        role: {
            type: String,
            enum: {
                values: ["admin", "user"],
                message: "{VALUE} is not a valid role",
            },
            default: "user",
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        otp: {
            type: String,
            default: null,
        },
        otpExpiry: {
            type: Date,
            default: null,
        },
        isAdminDeleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

UserSchema.methods.generateHashPassword = async (password) => {
    return bcrypt.hash(password, await bcrypt.genSalt(8));
};
UserSchema.methods.comparePassword = async (inputPassword,storedHashedPassword)=>{
    return bcrypt.compare(inputPassword, storedHashedPassword);
};
// Optional: Indexing
// UserSchema.index({ email: 1 });
const UserModel = new mongoose.model("user", UserSchema);
module.exports = UserModel;
