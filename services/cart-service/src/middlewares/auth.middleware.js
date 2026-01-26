/**
 * Authentication Middleware
 * Xác thực JWT token từ Auth Service
 * Author: Cart Service Team
 */
const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Middleware xác thực JWT token
 * Decode token và gán thông tin user vào req.user
 */
async function authenticate(req, res, next) {
  try {
    // Skip auth in development if explicitly disabled
    if (process.env.SKIP_AUTH === 'true') {
      req.user = {
        userId: process.env.TEST_USER_ID || '000000000000000000000001',
        email: process.env.TEST_EMAIL || 'test@pawcare.com',
        roles: ['customer'],
        tokenVersion: 0
      };
      return next();
    }

    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.split(' ')[1];
    
    let payload;
    try {
      payload = jwt.verify(token, config.jwt.secret);
    } catch (err) {
      return res.status(401).json({ error: 'Token is invalid or expired' });
    }

    // Gán user info từ token vào request
    req.user = {
      userId: payload.userId,
      email: payload.email,
      roles: payload.roles || ['customer'],
      tokenVersion: payload.tokenVersion
    };

    next();
  } catch (error) {
    console.error('[AUTH MIDDLEWARE ERROR]', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
}

/**
 * Middleware kiểm tra roles
 * Usage: protectRoute(['admin', 'staff'])
 */
function protectRoute(allowedRoles = []) {
  return [
    authenticate,
    (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const hasRole = allowedRoles.some(role => 
        req.user.roles?.includes(role)
      );

      if (!hasRole) {
        return res.status(403).json({ 
          error: `Access denied. Required roles: ${allowedRoles.join(', ')}` 
        });
      }

      next();
    }
  ];
}

module.exports = {
  authenticate,
  protectRoute
};
