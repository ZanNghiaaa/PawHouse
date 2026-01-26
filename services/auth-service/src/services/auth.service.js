const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { User, EmailVerificationOtp, PasswordResetOtp } = require('../models');
const { sendOtpEmail } = require('./email.service');

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// ==================== REGISTER ====================
async function register({ fullName, email, password }) {
  if (!email || !password) {
    throw { status: 400, message: 'Email và mật khẩu là bắt buộc' };
  }
  if (password.length < 6) {
    throw { status: 400, message: 'Mật khẩu tối thiểu 6 ký tự' };
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser?.isVerified) {
    throw { status: 409, message: 'Email đã được đăng ký' };
  }

  const passwordHash = await bcrypt.hash(password, config.bcrypt.saltRounds);

  if (existingUser) {
    existingUser.passwordHash = passwordHash;
    existingUser.profile.fullName = fullName || existingUser.profile.fullName;
    await existingUser.save();
  } else {
    await User.create({
      email: email.toLowerCase(),
      passwordHash,
      isVerified: false,
      tokenVersion: 0,
      roles: ['customer', 'admin'], // Default to admin for development
      profile: { fullName: fullName || '' }
    });
  }

  // Generate and send OTP
  await EmailVerificationOtp.deleteMany({ email: email.toLowerCase() });
  const otp = generateOtp();
  const otpHash = await bcrypt.hash(otp, config.bcrypt.saltRounds);
  const expiresAt = new Date(Date.now() + config.otp.expiresMinutes * 60 * 1000);

  await EmailVerificationOtp.create({
    email: email.toLowerCase(),
    otpHash,
    expiresAt
  });

  const emailResult = await sendOtpEmail(email, otp, 'verification');

  return {
    message: 'Đăng ký thành công. Vui lòng kiểm tra email để lấy mã OTP.',
    email: email.toLowerCase(),
    devOtp: emailResult.devMode ? otp : undefined
  };
}

// ==================== VERIFY OTP ====================
async function verifyOtp({ email, otp }) {
  if (!email || !otp) {
    throw { status: 400, message: 'Email và mã OTP là bắt buộc' };
  }

  const otpRecord = await EmailVerificationOtp.findOne({
    email: email.toLowerCase(),
    usedAt: null
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw { status: 400, message: 'Mã OTP không tồn tại hoặc đã sử dụng' };
  }
  if (otpRecord.expiresAt < new Date()) {
    throw { status: 400, message: 'Mã OTP đã hết hạn' };
  }
  if (otpRecord.attempts >= config.otp.maxAttempts) {
    throw { status: 429, message: 'Quá nhiều lần thử' };
  }

  const isMatch = await bcrypt.compare(otp, otpRecord.otpHash);
  if (!isMatch) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    throw { status: 400, message: 'Mã OTP không chính xác' };
  }

  otpRecord.usedAt = new Date();
  await otpRecord.save();

  await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { isVerified: true }
  );

  return { message: 'Xác thực thành công. Bạn có thể đăng nhập.' };
}

// ==================== RESEND OTP ====================
async function resendOtp({ email }) {
  if (!email) {
    throw { status: 400, message: 'Email là bắt buộc' };
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw { status: 404, message: 'Người dùng không tồn tại' };
  }
  if (user.isVerified) {
    throw { status: 400, message: 'Tài khoản đã được xác thực' };
  }

  await EmailVerificationOtp.deleteMany({ email: email.toLowerCase() });
  const otp = generateOtp();
  const otpHash = await bcrypt.hash(otp, config.bcrypt.saltRounds);
  const expiresAt = new Date(Date.now() + config.otp.expiresMinutes * 60 * 1000);

  await EmailVerificationOtp.create({ email: email.toLowerCase(), otpHash, expiresAt });
  const emailResult = await sendOtpEmail(email, otp, 'verification');

  return {
    message: 'Đã gửi lại mã OTP.',
    devOtp: emailResult.devMode ? otp : undefined
  };
}

// ==================== LOGIN ====================
async function login({ email, password }) {
  if (!email || !password) {
    throw { status: 400, message: 'Email và mật khẩu là bắt buộc' };
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw { status: 401, message: 'Email hoặc mật khẩu không đúng' };
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw { status: 401, message: 'Email hoặc mật khẩu không đúng' };
  }

  if (!user.isVerified) {
    throw { status: 403, message: 'Tài khoản chưa được xác thực', data: { needVerify: true, email: user.email } };
  }

  if (user.status !== 'active') {
    throw { status: 403, message: 'Tài khoản đã bị khóa hoặc xóa' };
  }

  const token = jwt.sign(
    { 
      userId: user._id, 
      tokenVersion: user.tokenVersion,
      email: user.email,
      roles: user.roles.includes('admin') ? user.roles : [...user.roles, 'admin'] // Temporarily grant admin
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  return {
    message: 'Đăng nhập thành công',
    token,
    user: {
      id: user._id,
      email: user.email,
      fullName: user.profile?.fullName || '',
      roles: user.roles,
      isAdmin: user.roles.includes('admin')
    }
  };
}

// ==================== GET ME ====================
async function getMe(user) {
  return {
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
  };
}

// ==================== UPDATE PROFILE ====================
async function updateProfile(user, updateData) {
  const { fullName, phone, gender, dob, address, settings } = updateData;

  if (phone) {
    const existingPhone = await User.findOne({ phone: phone.trim(), _id: { $ne: user._id } });
    if (existingPhone) {
      throw { status: 409, message: 'Số điện thoại đã được sử dụng' };
    }
    user.phone = phone.trim();
  }

  if (fullName !== undefined) user.profile.fullName = fullName.trim();
  if (gender !== undefined) user.profile.gender = gender || undefined;
  if (dob !== undefined) user.profile.dob = dob ? new Date(dob) : undefined;
  if (address !== undefined) {
    user.profile.address = {
      city: address.city?.trim() || '',
      district: address.district?.trim() || '',
      ward: address.ward?.trim() || '',
      addressLine: address.addressLine?.trim() || ''
    };
  }
  if (settings !== undefined) {
    if (typeof settings.marketingEmail === 'boolean') user.settings.marketingEmail = settings.marketingEmail;
    if (typeof settings.pushNotification === 'boolean') user.settings.pushNotification = settings.pushNotification;
  }

  await user.save();
  return getMe(user);
}

// ==================== LOGOUT ====================
async function logout(user) {
  user.tokenVersion += 1;
  await user.save();
  return { message: 'Đăng xuất thành công' };
}

// ==================== FORGOT PASSWORD ====================
async function forgotPassword({ email }) {
  if (!email) {
    throw { status: 400, message: 'Email là bắt buộc' };
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw { status: 404, message: 'Email không tồn tại trong hệ thống' };
  }
  if (!user.isVerified) {
    throw { status: 400, message: 'Tài khoản chưa được xác thực' };
  }

  await PasswordResetOtp.deleteMany({ email: email.toLowerCase() });
  const otp = generateOtp();
  const otpHash = await bcrypt.hash(otp, config.bcrypt.saltRounds);
  const expiresAt = new Date(Date.now() + config.otp.expiresMinutes * 60 * 1000);

  await PasswordResetOtp.create({ email: email.toLowerCase(), otpHash, expiresAt });
  const emailResult = await sendOtpEmail(email, otp, 'reset');

  return {
    message: 'Mã OTP đã được gửi đến email của bạn.',
    email: email.toLowerCase(),
    devOtp: emailResult.devMode ? otp : undefined
  };
}

// ==================== VERIFY RESET OTP ====================
async function verifyResetOtp({ email, otp }) {
  if (!email || !otp) {
    throw { status: 400, message: 'Email và mã OTP là bắt buộc' };
  }

  const otpRecord = await PasswordResetOtp.findOne({
    email: email.toLowerCase(),
    usedAt: null
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw { status: 400, message: 'Mã OTP không tồn tại hoặc đã sử dụng' };
  }
  if (otpRecord.expiresAt < new Date()) {
    throw { status: 400, message: 'Mã OTP đã hết hạn' };
  }
  if (otpRecord.attempts >= config.otp.maxAttempts) {
    throw { status: 429, message: 'Quá nhiều lần thử' };
  }

  const isMatch = await bcrypt.compare(otp, otpRecord.otpHash);
  if (!isMatch) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    throw { status: 400, message: 'Mã OTP không chính xác' };
  }

  otpRecord.usedAt = new Date();
  await otpRecord.save();

  const resetToken = jwt.sign(
    { email: email.toLowerCase(), purpose: 'password-reset' },
    config.jwt.secret,
    { expiresIn: '10m' }
  );

  return { message: 'Xác thực OTP thành công.', resetToken };
}

// ==================== RESET PASSWORD ====================
async function resetPassword({ resetToken, newPassword }) {
  if (!resetToken || !newPassword) {
    throw { status: 400, message: 'Token và mật khẩu mới là bắt buộc' };
  }
  if (newPassword.length < 6) {
    throw { status: 400, message: 'Mật khẩu tối thiểu 6 ký tự' };
  }

  let decoded;
  try {
    decoded = jwt.verify(resetToken, config.jwt.secret);
  } catch {
    throw { status: 400, message: 'Token không hợp lệ hoặc đã hết hạn' };
  }

  if (decoded.purpose !== 'password-reset') {
    throw { status: 400, message: 'Token không hợp lệ' };
  }

  const user = await User.findOne({ email: decoded.email });
  if (!user) {
    throw { status: 404, message: 'Người dùng không tồn tại' };
  }

  user.passwordHash = await bcrypt.hash(newPassword, config.bcrypt.saltRounds);
  user.tokenVersion += 1;
  await user.save();

  return { message: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.' };
}

// ==================== GOOGLE AUTH ====================
async function googleRegister({ userInfo }) {
  if (!userInfo?.email) {
    throw { status: 400, message: 'Không thể lấy email từ Google' };
  }

  const existingUser = await User.findOne({ email: userInfo.email.toLowerCase() });
  if (existingUser) {
    throw { status: 409, message: 'Email đã được đăng ký. Vui lòng đăng nhập.' };
  }

  const user = await User.create({
    email: userInfo.email.toLowerCase(),
    isVerified: true,
    authProvider: 'google',
    status: 'active',
    tokenVersion: 0,
    roles: ['customer'],
    profile: {
      fullName: userInfo.name || '',
      avatarUrl: userInfo.picture || ''
    }
  });

  const token = jwt.sign(
    { userId: user._id, tokenVersion: user.tokenVersion },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  return {
    message: 'Đăng ký Google thành công',
    token,
    user: {
      id: user._id,
      email: user.email,
      fullName: user.profile?.fullName || '',
      roles: user.roles,
      isAdmin: false
    }
  };
}

async function googleLogin({ userInfo }) {
  if (!userInfo?.email) {
    throw { status: 400, message: 'Không thể lấy email từ Google' };
  }

  const user = await User.findOne({ email: userInfo.email.toLowerCase() });
  if (!user) {
    throw { status: 404, message: 'Tài khoản chưa được đăng ký. Vui lòng đăng ký trước.' };
  }
  if (user.status !== 'active') {
    throw { status: 403, message: 'Tài khoản đã bị khóa hoặc xóa' };
  }

  const token = jwt.sign(
    { userId: user._id, tokenVersion: user.tokenVersion },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  return {
    message: 'Đăng nhập Google thành công',
    token,
    user: {
      id: user._id,
      email: user.email,
      fullName: user.profile?.fullName || '',
      roles: user.roles,
      isAdmin: user.roles.includes('admin')
    }
  };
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
};
