const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.controller");
const { authenticate } = require("../middlewares/auth");

// Public routes
router.get("/", productController.getAll);
router.get("/slug/:slug", productController.getBySlug);
router.get("/:id", productController.getById);

// Protected routes (admin only)
router.post("/", authenticate, productController.create);
router.put("/:id", authenticate, productController.update);
router.delete("/:id", authenticate, productController.delete);

module.exports = router;
