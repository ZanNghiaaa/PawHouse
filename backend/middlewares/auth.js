const jwt = require("jsonwebtoken");
const { User } = require("../models");
const config = require("../config");

async function authenticate(req, res, next) {
  try {
    console.log("\n[AUTH MIDDLEWARE]");
    console.log("  Method:", req.method);
    console.log("  URL:", req.originalUrl);
    console.log(
      "  Headers:",
      req.headers.authorization ? "Token present" : "NO TOKEN"
    );

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("  ❌ No valid authorization header");
      return res.status(401).json({ error: "Token không hợp lệ" });
    }

    const token = authHeader.split(" ")[1];
    let payload;
    try {
      payload = jwt.verify(token, config.jwt.secret);
      console.log("  ✅ Token verified, userId:", payload.userId);
    } catch {
      console.log("  ❌ Token verification failed");
      return res
        .status(401)
        .json({ error: "Token không hợp lệ hoặc đã hết hạn" });
    }

    const user = await User.findById(payload.userId);
    if (!user || user.status !== "active") {
      console.log("  ❌ User not found or inactive");
      return res.status(401).json({ error: "Người dùng không tồn tại" });
    }

    if (user.tokenVersion !== payload.tokenVersion) {
      console.log("  ❌ Token version mismatch");
      return res.status(401).json({ error: "Phiên đăng nhập đã hết hạn" });
    }

    console.log(
      "  ✅ Auth successful, user:",
      user.email,
      "- roles:",
      user.roles
    );
    req.user = user;
    next();
  } catch (err) {
    console.log("  ❌ Auth error:", err.message);
    next(err);
  }
}

function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Chưa đăng nhập" });
    }

    const hasRole = roles.some((role) => req.user.roles.includes(role));
    if (!hasRole) {
      return res.status(403).json({ error: "Không có quyền truy cập" });
    }

    next();
  };
}

function protectRoute(roles = []) {
  return [
    authenticate,
    requireRoles(...roles),
  ];
}

function isAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Chưa đăng nhập" });
  }

  if (!req.user.roles.includes("admin")) {
    return res.status(403).json({ error: "Không có quyền truy cập" });
  }

  next();
}

module.exports = { authenticate, requireRoles, protectRoute, isAdmin };
