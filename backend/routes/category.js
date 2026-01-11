const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category.controller");
const { authenticate } = require("../middlewares/auth");

// Public routes
router.get("/", categoryController.getAll);
router.get("/:id", categoryController.getById);

// Protected routes (admin only)
router.post("/", authenticate, categoryController.create);
router.put("/:id", authenticate, categoryController.update);
router.delete("/:id", authenticate, categoryController.delete);

module.exports = router;
