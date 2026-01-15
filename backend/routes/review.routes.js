const express = require('express');
const router = express.Router();
const {protectRoute} = require('../middlewares/auth');
const reviewController = require('../controllers/review.controller');

// =============================================================================
// PUBLIC ROUTES - Tất cả role (Admin/Staff/Veterinarian/User/Guest)
// =============================================================================

// 67. View review list - Admin, Staff, Veterinarian, User, Guest
router.get('/', reviewController.listReviews);

// Protected list for dashboard (ensures role is read from token)
router.get('/manage', ...protectRoute(["admin","staff"]), reviewController.listReviews);

// 71. Search review - All roles
router.get('/search', reviewController.searchReviews);

// Protected search for dashboard
router.get('/manage/search', ...protectRoute(["admin","staff"]), reviewController.searchReviews);

// 68. View review detail - Admin, Staff, Veterinarian, User, Guest
router.get('/:id', reviewController.getReview);

// 72. Filter review - Admin, Staff, Veterinarian, User, Guest
// (Filter được tích hợp trong GET / - listReviews)

// =============================================================================
// AUTHENTICATED ROUTES
// =============================================================================

// 66. Create product reviews - Customer, Admin, Staff
router.post('/', ...protectRoute(["customer","admin","staff"]), reviewController.createReview);

// 69. Edit review - Customer, Admin, Staff (theo bảng ảnh)
router.put('/:id', ...protectRoute(["customer","admin","staff"]), reviewController.updateReview);

// 70. Delete review - Customer, Admin, Staff
router.delete('/:id', ...protectRoute(["customer","admin","staff"]), reviewController.deleteOrHideReview);

// Reply to Review - Customer/Admin/Staff can reply
router.post('/:id/replies', ...protectRoute(["customer","admin","staff"]), reviewController.createReply);

// View replies - All roles (public)
router.get('/:id/replies', reviewController.listReplies);

module.exports = router;


