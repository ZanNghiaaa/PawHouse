const express = require('express')
const { authController } = require('../controllers')
const { authenticate } = require('../middlewares')

const router = express.Router()

router.post('/register', authController.register)
router.post('/verify-otp', authController.verifyOtp)
router.post('/resend-otp', authController.resendOtp)
router.post('/login', authController.login)
router.get('/me', authenticate, authController.getMe)
router.put('/profile', authenticate, authController.updateProfile)
router.post('/logout', authenticate, authController.logout)

router.post('/forgot-password', authController.forgotPassword)
router.post('/verify-reset-otp', authController.verifyResetOtp)
router.post('/reset-password', authController.resetPassword)

router.post('/google/register', authController.googleRegister)
router.post('/google/login', authController.googleLogin)

module.exports = router
