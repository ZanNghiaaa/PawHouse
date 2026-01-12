const express = require("express");
const postController = require("../controllers/post.controller");
const { authenticate, isAdmin } = require("../middlewares/auth");

const router = express.Router();

// Public routes
router.get("/slug/:slug", postController.getBySlug);

// Protected routes (admin only)
router.get("/", authenticate, isAdmin, postController.getAll);
router.get("/:id", authenticate, isAdmin, postController.getById);
router.post("/", authenticate, isAdmin, postController.create);
router.put("/:id", authenticate, isAdmin, postController.update);
router.put("/:id/toggle-status", authenticate, isAdmin, postController.toggleStatus);
router.delete("/:id", authenticate, isAdmin, postController.delete);

module.exports = router;
