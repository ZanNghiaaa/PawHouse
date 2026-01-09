const jwt = require('jsonwebtoken')
const { User } = require('../models')
const config = require('../config')

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token không hợp lệ' })
    }

    const token = authHeader.split(' ')[1]
    let payload
    try {
      payload = jwt.verify(token, config.jwt.secret)
    } catch {
      return res.status(401).json({ error: 'Token không hợp lệ hoặc đã hết hạn' })
    }

    const user = await User.findById(payload.userId)
    if (!user || user.status !== 'active') {
      return res.status(401).json({ error: 'Người dùng không tồn tại' })
    }

    if (user.tokenVersion !== payload.tokenVersion) {
      return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn' })
    }

    req.user = user
    next()
  } catch (err) {
    next(err)
  }
}

function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Chưa đăng nhập' })
    }

    const hasRole = roles.some((role) => req.user.roles.includes(role))
    if (!hasRole) {
      return res.status(403).json({ error: 'Không có quyền truy cập' })
    }

    next()
  }
}

module.exports = { authenticate, requireRoles }
