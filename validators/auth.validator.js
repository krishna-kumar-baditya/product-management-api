const Joi = require("joi");
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

const signupSchema = Joi.object({
    name: Joi.string().min(2).required().messages({
        "string.min": "name must be at least 3 character",
        "string..required": "Name is required",
    }),
    email: Joi.string().email().required().messages({
        "string.email": "Email must be a valid email address.",
        "any.required": "Email is required.",
    }),
    password: Joi.string()
        .pattern(passwordRegex)
        .message(
            "Password must be at least 8 characters long and include at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character."
        )
        .required()
        .messages({
            "any.required": "Password is required.",
        }),
    age: Joi.number().integer().positive().optional(), // or required() if needed
    role: Joi.string().valid("user", "admin").optional(),
});
const signinSchema = Joi.object({
    email: Joi.string().email().required().messages({
        "string.email": "Email must be a valid email address.",
        "any.required": "Email is required.",
    }),
    password: Joi.string().required().messages({
        "any.required": "Password is required.",
    }),
});
module.exports = {
    signupSchema,
    signinSchema,
};
