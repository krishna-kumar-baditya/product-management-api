const AuthRepository = require("../repository/auth.repositories");
const { signupSchema, signinSchema } = require("../validators/auth.validator");
const FileDeleter = require("../helper/deleteFile");
const Mailer = require("../helper/mailer");
const jwt = require("jsonwebtoken");
const generateOTP = require("../helper/generateOtp");
const fileDeleter = new FileDeleter("uploads/profile");

class AuthController {
    async signup(req, res) {
        try {
            const { error, value } = signupSchema.validate(req.body, {
                abortEarly: false,
            });
            if (error) {
                const messages = error.details.map((detail) => detail.message);
                if (req.file) {
                    fileDeleter.deleteSingle( req.file.filename); // Clean up the uploaded image
                }

                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: messages,
                });
            }
            if (!req.file) {
                fileDeleter.deleteSingle(req.file.filename);

                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "profilePic is required",
                });
            }
            const { email, password, name, age, role } = value;
            const profilePic = req.file.filename ?? null;
            const hashedPassword = await AuthRepository.hashedPassword(
                password
            );
            const isEmailExists = await AuthRepository.findByEmail(email);
            if (isEmailExists) {
                fileDeleter.deleteSingle(profilePic);
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "Email is already taken",
                });
            }
            const otp = generateOTP();
            const otpExpiry = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes from now

            const userObj = {
                email,
                password: hashedPassword,
                name,
                age,
                role,
                profilePic,
                otp,
                otpExpiry,
                isVerified: false,
            };
            const newUser = await AuthRepository.createUser(userObj);
            if (newUser) {
                const mailer = new Mailer(
                    "Gmail",
                    process.env.APP_EMAIL,
                    process.env.APP_PASSWORD
                );
                const mailObj = {
                    to: email,
                    subject: "Registration Confirmation",
                    text: `You have successfully registered with us with ${email} email id and please verify your account through email and otp we provide ${otp}, otp will be expired in 2 minutes Thank You!!!`,
                };
                await mailer.sendMail(mailObj);
                const userWithoutSensitiveData = await AuthRepository.findById(
                    newUser._id
                );
                return res.status(201).send({
                    success: true,

                    status: 201,
                    data: userWithoutSensitiveData,
                    message: "Registration successfully completed!",
                });
            } else {
                fileDeleter.deleteSingle(profilePic);

                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "Something went wrong during registration",
                });
            }
        } catch (error) {
            fileDeleter.deleteSingle(req.file.filename);

            return res.status(500).send({
                success: false,

                status: 500,
                message: `error in signup of AuthController due to ${error.message}`,
            });
        }
    }
    async verifyEmail(req, res) {
        try {
            const { email, otp } = req.body;
            const user = await AuthRepository.findByEmail(email);
            console.log("user ", user);

            if (!user) {
                return res.status(404).send({
                    success: false,

                    status: 404,
                    message: "User not found",
                });
            }
            if (user.isVerified) {
                return res.status(200).send({
                    success: true,
                    data: user,
                    status: 200,
                    message: "Email is already verified",
                });
            }
            if (user.otp !== otp || new Date() > user.otpExpiry) {
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "Invalid or expired OTP",
                });
            }
            const data = await AuthRepository.markEmailAsVerified(email);
            return res.status(200).send({
                success: true,

                status: 200,
                data,
                message: "Email verification successfully!",
            });
        } catch (error) {
            return res.status(500).send({
                success: false,

                status: 500,
                message: `error in verifyEmail of AuthController due to ${error.message}`,
            });
        }
    }
    async resendOtp(req, res) {
        try {
            const { email } = req.body;
            const user = await AuthRepository.findByEmail(email);
            if (!user) {
                return res.status(404).send({
                    success: false,

                    status: 404,
                    message: "User not found",
                });
            }
            if (user.isVerified) {
                return res.status(200).send({
                    success: true,

                    status: 200,
                    message: "Email is already verified",
                });
            }
            const otp = generateOTP();
            const otpExpiry = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes from now
            await AuthRepository.updateVerificationOtp(email, otp, otpExpiry);
            const mailer = new Mailer(
                "Gmail",
                process.env.APP_EMAIL,
                process.env.APP_PASSWORD
            );
            const mailObj = {
                to: email,
                subject: "New OTP for email verification",
                text: `Your OTP is : ${otp}, otp will be expired in 2 minutes Thank You!!!`,
            };
            await mailer.sendMail(mailObj);
            return res.status(200).send({
                success: true,

                status: 200,
                message: "New OTP has been sent to your email.",
            });
        } catch (error) {
            return res.status(500).send({
                success: false,

                status: 500,
                message: `error in resendLink of AuthController due to ${error.message}`,
            });
        }
    }
    async signin(req, res) {
        try {
            const { error, value } = signinSchema.validate(req.body, {
                abortEarly: false,
            });
            if (error) {
                const messages = error.details.map((detail) => detail.message);
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: messages,
                });
            }
            const { email, password } = value;
            const user = await AuthRepository.findByEmail(email);
            // console.log("user ", user);

            if (!user) {
                return res.status(401).send({
                    success: false,

                    status: 401,
                    message: "Authentication failed. Invalid credential",
                });
            }
            if (!user.isVerified) {
                return res.status(400).send({
                    success: true,

                    status: 400,
                    message: "before login verify your eamil first",
                });
            }
            const isPasswordValid = await AuthRepository.validPassword(
                password,
                user.password
            );
            if (!isPasswordValid) {
                return res.status(401).send({
                    success: false,

                    status: 401,
                    message: "Authentication failed. Invalid credential",
                });
            }

            const payload = { id: user._id };
            const token = jwt.sign(payload, process.env.JWT_SECRET, {
                expiresIn: "1H",
            });
            const userWithoutSensitiveData = await AuthRepository.findById(
                user._id
            );
            return res.status(200).send({
                success: true,

                status: 200,
                data: userWithoutSensitiveData,
                token,
                message: "signin successfully",
            });
        } catch (error) {
            return res.status(500).send({
                success: false,

                status: 500,
                message: `error in signin of AuthController due to ${error.message}`,
            });
        }
    }
    async forgetPassword(req, res) {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "Email is required",
                });
            }
            const user = await AuthRepository.findByEmail(email);
            if (!user) {
                return res.status(404).send({
                    success: false,

                    status: 404,
                    message: "User not found",
                });
            }

            if (!user.isVerified) {
                return res.status(400).send({
                    success: true,

                    status: 400,
                    message: "user is not verified, verify your eamil first",
                });
            }

            if (!user) {
                return res.status(404).send({
                    success: false,

                    status: 404,
                    message: "User not found",
                });
            }
            const payload = { id: user._id };

            // generate token
            const token = jwt.sign(payload, process.env.JWT_SECRET, {
                expiresIn: "5M",
            });
            // send email with reset link
            const resetLink = `http://localhost:5173/reset-password?token=${token}`;
            const mailer = new Mailer(
                "Gmail",
                process.env.APP_EMAIL,
                process.env.APP_PASSWORD
            );
            const mailObj = {
                to: email,
                subject: "Reset Password Request",
                html: `
                    <p>You requested a password reset.</p>
                    <p><strong>Click the link below to reset your password:</strong></p>
                    <p><a href="${resetLink}" style="color: #1e90ff; text-decoration: none; font-weight: bold;">Reset Password</a></p>
                    <p style="color: red;">This link will expire in 5 minutes.</p>
                    <br/>
                    <p>Thank you!</p>
                `,
            };
            await mailer.sendMail(mailObj);
            return res.status(200).send({
                success: true,

                status: 200,
                message: "Password reset link has been sent to your email",
            });
        } catch (error) {
            return res.status(500).send({
                success: false,

                status: 500,
                message: `error in forgetPassword of AuthController due to ${error.message}`,
            });
        }
    }
    async resetPassword(req, res) {
        try {
            const { token, newPassword, confirmPassword } = req.body;
            if (!token) {
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "token is reuired",
                });
            }
            if (!newPassword) {
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "newPassword is reuired",
                });
            }
            if (!confirmPassword) {
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "confirmPassword is reuired",
                });
            }
            if (newPassword !== confirmPassword) {
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "passowrd not match",
                });
            }
            let decoded;
            try {
                decoded = jwt.verify(token, process.env.JWT_SECRET);
            } catch (error) {
                return res.status(401).send({
                    success: false,

                    status: 401,
                    message: "invalid or expired token",
                });
            }
            console.log("decoded ", decoded);

            const hashedPassword = await AuthRepository.hashedPassword(
                newPassword
            );
            const updateUser = await AuthRepository.updatePassword(
                decoded.id,
                hashedPassword
            );
            if (!updateUser) {
                return res.status(400).send({
                    success: false,

                    status: 400,
                    message: "Failed to update password",
                });
            }
            return res.status(200).send({
                success: true,

                status: 200,
                message: "Password has been updated successfully",
            });
        } catch (error) {
            return res.status(500).send({
                success: false,

                status: 500,
                message: `error in resetPassword of AuthController due to ${error.message}`,
            });
        }
    }
}
module.exports = new AuthController();
