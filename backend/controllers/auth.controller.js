const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { OAuth2Client } = require('google-auth-library')
const { User, EmailVerificationOtp, PasswordResetOtp } = require('../models')
const { sendOtpEmail, sendPasswordResetEmail } = require('../services/email')
const config = require('../config')

const googleClient = new OAuth2Client(config.google.clientId)

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

async function register(req, res, next) {
  try {
    const { fullName, email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu tối thiểu 6 ký tự' })
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      if (existingUser.isVerified) {
        return res.status(409).json({ error: 'Email đã được đăng ký' })
      }
      existingUser.passwordHash = await bcrypt.hash(password, config.bcrypt.saltRounds)
      existingUser.profile.fullName = fullName || existingUser.profile.fullName
      await existingUser.save()
    } else {
      const passwordHash = await bcrypt.hash(password, config.bcrypt.saltRounds)
      await User.create({
        email: email.toLowerCase(),
        passwordHash,
        isVerified: false, 
        tokenVersion: 0,
        roles: ['customer'],
        profile: { fullName: fullName || '' }
      })
    }

    await EmailVerificationOtp.deleteMany({ email: email.toLowerCase() })

    const otp = generateOtp()
    const otpHash = await bcrypt.hash(otp, config.bcrypt.saltRounds)
    const expiresAt = new Date(Date.now() + config.otp.expiresMinutes * 60 * 1000)

    await EmailVerificationOtp.create({
      email: email.toLowerCase(),
      otpHash,
      expiresAt
    })

    const emailResult = await sendOtpEmail(email, otp)

    const response = {
      message: 'Đăng ký thành công. Vui lòng kiểm tra email để lấy mã OTP.',
      email: email.toLowerCase()
    }

    if (emailResult.devMode) {
      response.devOtp = otp
    }

    res.status(201).json(response)
  } catch (err) {
    next(err)
  }
}

async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email và mã OTP là bắt buộc' })
    }

    const otpRecord = await EmailVerificationOtp.findOne({
      email: email.toLowerCase(),
      usedAt: null
    }).sort({ createdAt: -1 })

    if (!otpRecord) {
      return res.status(400).json({ error: 'Mã OTP không tồn tại hoặc đã sử dụng' })
    }

    if (otpRecord.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Mã OTP đã hết hạn. Vui lòng đăng ký lại.' })
    }

    if (otpRecord.attempts >= config.otp.maxAttempts) {
      return res.status(429).json({ error: 'Quá nhiều lần thử. Vui lòng đăng ký lại.' })
    }

    const isMatch = await bcrypt.compare(otp, otpRecord.otpHash)
    if (!isMatch) {
      otpRecord.attempts += 1
      await otpRecord.save()
      return res.status(400).json({ error: 'Mã OTP không chính xác' })
    }

    otpRecord.usedAt = new Date()
    await otpRecord.save()

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(404).json({ error: 'Người dùng không tồn tại' })
    }

    user.isVerified = true
    await user.save()

    res.json({ message: 'Xác thực thành công. Bạn có thể đăng nhập.' })
  } catch (err) {
    next(err)
  }
}

async function resendOtp(req, res, next) {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ error: 'Email là bắt buộc' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(404).json({ error: 'Người dùng không tồn tại' })
    }

    if (user.isVerified) {
      return res.status(400).json({ error: 'Tài khoản đã được xác thực' })
    }

    await EmailVerificationOtp.deleteMany({ email: email.toLowerCase() })

    const otp = generateOtp()
    const otpHash = await bcrypt.hash(otp, config.bcrypt.saltRounds)
    const expiresAt = new Date(Date.now() + config.otp.expiresMinutes * 60 * 1000)

    await EmailVerificationOtp.create({
      email: email.toLowerCase(),
      otpHash,
      expiresAt
    })

    const emailResult = await sendOtpEmail(email, otp)

    const response = { message: 'Đã gửi lại mã OTP.' }
    if (emailResult.devMode) {
      response.devOtp = otp
    }

    res.json(response)
  } catch (err) {
    next(err)
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' })
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' })
    }

    if (!user.isVerified) {
      return res.status(403).json({
        error: 'Tài khoản chưa được xác thực. Vui lòng xác thực OTP.',
        needVerify: true,
        email: user.email
      })
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Tài khoản đã bị khóa hoặc xóa' })
    }

    const token = jwt.sign(
      { userId: user._id, tokenVersion: user.tokenVersion },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    )

    const isAdmin = user.roles.includes('admin')

    res.json({
      message: 'Đăng nhập thành công',
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.profile?.fullName || '',
        avatarUrl: user.profile?.avatarUrl || '',
        roles: user.roles,
        isAdmin
      }
    })
  } catch (err) {
    next(err)
  }
}

async function getMe(req, res) {
  const user = req.user
  res.json({
    user: {
      id: user._id,
      email: user.email,
      phone: user.phone || '',
      profile: {
        fullName: user.profile?.fullName || '',
        avatarUrl: user.profile?.avatarUrl || '',
        gender: user.profile?.gender || '',
        dob: user.profile?.dob || null,
        address: user.profile?.address || {}
      },
      roles: user.roles,
      isAdmin: user.roles.includes('admin'),
      settings: user.settings || {},
      createdAt: user.createdAt
    }
  })
}

async function updateProfile(req, res, next) {
  try {
    const user = req.user
    let { fullName, phone, gender, dob, address, settings, avatarUrl } = req.body

    // Parse JSON strings from FormData
    if (typeof address === 'string') {
      try {
        address = JSON.parse(address)
      } catch (e) {
        address = undefined
      }
    }
    if (typeof settings === 'string') {
      try {
        settings = JSON.parse(settings)
      } catch (e) {
        settings = undefined
      }
    }

    // Handle avatar upload
    if (req.file) {
      // Save file locally
      const fs = require('fs')
      const path = require('path')
      const uploadDir = path.join(__dirname, '..', 'uploads', 'avatars')
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }
      
      // Generate unique filename
      const ext = path.extname(req.file.originalname)
      const filename = `user_${user._id}_${Date.now()}${ext}`
      const filepath = path.join(uploadDir, filename)
      
      // Write file
      fs.writeFileSync(filepath, req.file.buffer)
      
      // Save relative URL path
      user.profile.avatarUrl = `/uploads/avatars/${filename}`
    } else if (avatarUrl !== undefined) {
      // Set avatar from URL
      if (avatarUrl && avatarUrl.trim()) {
        // Allow both full URLs and relative paths
        if (avatarUrl.startsWith('http') || avatarUrl.startsWith('/uploads')) {
          user.profile.avatarUrl = avatarUrl.trim()
        } else {
          // Validate URL format for external URLs
          try {
            new URL(avatarUrl.trim())
            user.profile.avatarUrl = avatarUrl.trim()
          } catch (e) {
            return res.status(400).json({ error: 'URL avatar không hợp lệ' })
          }
        }
      } else {
        user.profile.avatarUrl = ''
      }
    }
          } catch (e) {
            return res.status(400).json({ error: 'URL avatar không hợp lệ' })
          }
        }
      } else {
        user.profile.avatarUrl = ''
      }
    }

    if (phone) {
      const existingPhone = await User.findOne({
        phone: phone.trim(),
        _id: { $ne: user._id }
      })
      if (existingPhone) {
        return res.status(409).json({ error: 'Số điện thoại đã được sử dụng' })
      }
      user.phone = phone.trim()
    }

    if (fullName !== undefined) {
      user.profile.fullName = fullName.trim()
    }

    if (gender !== undefined) {
      if (gender && !['male', 'female', 'other'].includes(gender)) {
        return res.status(400).json({ error: 'Giới tính không hợp lệ' })
      }
      user.profile.gender = gender || undefined
    }

    if (dob !== undefined) {
      if (dob) {
        const dobDate = new Date(dob)
        if (isNaN(dobDate.getTime())) {
          return res.status(400).json({ error: 'Ngày sinh không hợp lệ' })
        }
        user.profile.dob = dobDate
      } else {
        user.profile.dob = undefined
      }
    }

    if (address !== undefined) {
      user.profile.address = {
        city: address.city?.trim() || '',
        district: address.district?.trim() || '',
        ward: address.ward?.trim() || '',
        addressLine: address.addressLine?.trim() || ''
      }
    }

    if (settings !== undefined) {
      if (typeof settings.marketingEmail === 'boolean') {
        user.settings.marketingEmail = settings.marketingEmail
      }
      if (typeof settings.pushNotification === 'boolean') {
        user.settings.pushNotification = settings.pushNotification
      }
    }

    await user.save()

    res.json({
      message: 'Cập nhật thông tin thành công',
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone || '',
        profile: {
          fullName: user.profile?.fullName || '',
          avatarUrl: user.profile?.avatarUrl || '',
          gender: user.profile?.gender || '',
          dob: user.profile?.dob || null,
          address: user.profile?.address || {}
        },
        roles: user.roles,
        isAdmin: user.roles.includes('admin'),
        settings: user.settings || {},
        createdAt: user.createdAt
      }
    })
  } catch (err) {
    next(err)
  }
}

async function logout(req, res, next) {
  try {
    const user = req.user
    user.tokenVersion += 1
    await user.save()

    res.json({ message: 'Đăng xuất thành công' })
  } catch (err) {
    next(err)
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ error: 'Email là bắt buộc' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(404).json({ error: 'Email không tồn tại trong hệ thống' })
    }

    if (!user.isVerified) {
      return res.status(400).json({ error: 'Tài khoản chưa được xác thực. Vui lòng đăng ký lại.' })
    }

    await PasswordResetOtp.deleteMany({ email: email.toLowerCase() })

    const otp = generateOtp()
    const otpHash = await bcrypt.hash(otp, config.bcrypt.saltRounds)
    const expiresAt = new Date(Date.now() + config.otp.expiresMinutes * 60 * 1000)

    await PasswordResetOtp.create({
      email: email.toLowerCase(),
      otpHash,
      expiresAt
    })

    const emailResult = await sendPasswordResetEmail(email, otp)

    const response = {
      message: 'Mã OTP đã được gửi đến email của bạn.',
      email: email.toLowerCase()
    }

    if (emailResult.devMode) {
      response.devOtp = otp
    }

    res.json(response)
  } catch (err) {
    next(err)
  }
}

async function verifyResetOtp(req, res, next) {
  try {
    const { email, otp } = req.body

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email và mã OTP là bắt buộc' })
    }

    const otpRecord = await PasswordResetOtp.findOne({
      email: email.toLowerCase(),
      usedAt: null
    }).sort({ createdAt: -1 })

    if (!otpRecord) {
      return res.status(400).json({ error: 'Mã OTP không tồn tại hoặc đã sử dụng' })
    }

    if (otpRecord.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.' })
    }

    if (otpRecord.attempts >= config.otp.maxAttempts) {
      return res.status(429).json({ error: 'Quá nhiều lần thử. Vui lòng yêu cầu mã mới.' })
    }

    const isMatch = await bcrypt.compare(otp, otpRecord.otpHash)
    if (!isMatch) {
      otpRecord.attempts += 1
      await otpRecord.save()
      return res.status(400).json({ error: 'Mã OTP không chính xác' })
    }

    otpRecord.usedAt = new Date()
    await otpRecord.save()

    const resetToken = jwt.sign(
      { email: email.toLowerCase(), purpose: 'password-reset' },
      config.jwt.secret,
      { expiresIn: '10m' }
    )

    res.json({
      message: 'Xác thực OTP thành công.',
      resetToken
    })
  } catch (err) {
    next(err)
  }
}

async function resetPassword(req, res, next) {
  try {
    const { resetToken, newPassword } = req.body

    if (!resetToken || !newPassword) {
      return res.status(400).json({ error: 'Token và mật khẩu mới là bắt buộc' })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu tối thiểu 6 ký tự' })
    }

    let decoded
    try {
      decoded = jwt.verify(resetToken, config.jwt.secret)
    } catch {
      return res.status(400).json({ error: 'Token không hợp lệ hoặc đã hết hạn' })
    }

    if (decoded.purpose !== 'password-reset') {
      return res.status(400).json({ error: 'Token không hợp lệ' })
    }

    const user = await User.findOne({ email: decoded.email })
    if (!user) {
      return res.status(404).json({ error: 'Người dùng không tồn tại' })
    }

    user.passwordHash = await bcrypt.hash(newPassword, config.bcrypt.saltRounds)
    user.tokenVersion += 1
    await user.save()

    res.json({ message: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.' })
  } catch (err) {
    next(err)
  }
}

async function googleRegister(req, res, next) {
  try {
    const { userInfo } = req.body

    if (!userInfo) {
      return res.status(400).json({ error: 'Thông tin Google là bắt buộc' })
    }

    const { email, name, picture, email_verified } = userInfo

    if (!email) {
      return res.status(400).json({ error: 'Không thể lấy email từ Google' })
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() })

    if (existingUser) {
      return res.status(409).json({ error: 'Email đã được đăng ký. Vui lòng đăng nhập.' })
    }

    const user = await User.create({
      email: email.toLowerCase(),
      isVerified: email_verified || true,
      authProvider: 'google',
      status: 'active',
      tokenVersion: 0,
      roles: ['customer'],
      profile: {
        fullName: name || '',
        avatarUrl: picture || ''
      }
    })

    const token = jwt.sign(
      { userId: user._id, tokenVersion: user.tokenVersion },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    )

    res.status(201).json({
      message: 'Đăng ký Google thành công',
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.profile?.fullName || '',
        avatarUrl: user.profile?.avatarUrl || '',
        roles: user.roles,
        isAdmin: false
      }
    })
  } catch (err) {
    next(err)
  }
}

async function googleLogin(req, res, next) {
  try {
    const { userInfo } = req.body

    if (!userInfo) {
      return res.status(400).json({ error: 'Thông tin Google là bắt buộc' })
    }

    const { email } = userInfo

    if (!email) {
      return res.status(400).json({ error: 'Không thể lấy email từ Google' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })

    if (!user) {
      return res.status(404).json({ error: 'Tài khoản chưa được đăng ký. Vui lòng đăng ký trước.' })
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Tài khoản đã bị khóa hoặc xóa' })
    }

    const token = jwt.sign(
      { userId: user._id, tokenVersion: user.tokenVersion },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    )

    const isAdmin = user.roles.includes('admin')

    res.json({
      message: 'Đăng nhập Google thành công',
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.profile?.fullName || '',
        avatarUrl: user.profile?.avatarUrl || '',
        roles: user.roles,
        isAdmin
      }
    })
  } catch (err) {
    next(err)
  }
}

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  getMe,
  updateProfile,
  logout,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  googleRegister,
  googleLogin
}