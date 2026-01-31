const express = require('express')
const multer = require('multer')
const { authController } = require('../controllers')
const { authenticate } = require('../middlewares')

const router = express.Router()

// Configure multer for avatar upload
const upload = multer({
  storage: multer.memoryStorage(), // Store in memory as buffer
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Chỉ chấp nhận file ảnh'))
    }
  }
})

router.post('/register', authController.register)
router.post('/verify-otp', authController.verifyOtp)
router.post('/resend-otp', authController.resendOtp)
router.post('/login', authController.login)
router.get('/me', authenticate, authController.getMe)
router.put('/profile', authenticate, upload.single('avatar'), authController.updateProfile)
router.post('/logout', authenticate, authController.logout)

router.post('/forgot-password', authController.forgotPassword)
router.post('/verify-reset-otp', authController.verifyResetOtp)
router.post('/reset-password', authController.resetPassword)

router.post('/google/register', authController.googleRegister)
router.post('/google/login', authController.googleLogin)

module.exports = router
