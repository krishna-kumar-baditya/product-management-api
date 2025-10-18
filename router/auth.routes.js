const router = require('express').Router()
const AuthController = require('../controllers/auth.controller')
const FileUploader = require('../helper/fileUploader')
const fileUpload = new FileUploader({
    folderName : "uploads/profile",
    supportedFiles : ["image/png","image/jpeg","image/jpg"],
    fileSize : 1024 * 1024 * 2
})
router.post('/signup',fileUpload.upload().single('profilePic'),AuthController.signup)
router.post('/verify-email',AuthController.verifyEmail)
router.post('/resend-otp',AuthController.resendOtp)
router.post('/signin',AuthController.signin)
router.post('/forget-password',AuthController.forgetPassword)
router.put('/reset-password',AuthController.resetPassword)
module.exports = router