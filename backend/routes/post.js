const express = require("express");
const postController = require("../controllers/post.controller");
const { authenticate, isAdmin } = require("../middlewares/auth");

const router = express.Router();

// Public routes (no authentication required)
router.get("/public", postController.getPublicPosts);
router.get("/slug/:slug", postController.getBySlug);

// Protected routes (user must be logged in)
router.post("/", authenticate, postController.create);
router.get("/my-posts", authenticate, postController.getMyPosts);
router.put("/my-posts/:id", authenticate, postController.updateMyPost);
router.delete("/my-posts/:id", authenticate, postController.deleteMyPost);

// Admin only routes
router.get("/", authenticate, isAdmin, postController.getAll);
router.get("/:id", authenticate, isAdmin, postController.getById);
router.put("/:id", authenticate, isAdmin, postController.update);
router.put("/:id/toggle-status", authenticate, isAdmin, postController.toggleStatus);
router.delete("/:id", authenticate, isAdmin, postController.delete);

module.exports = router;
