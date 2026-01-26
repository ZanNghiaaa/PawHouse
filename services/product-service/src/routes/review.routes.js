const express = require('express');
const router = express.Router();
const { protectRoute } = require('../middlewares');
const reviewController = require('../controllers/review.controller');

// PUBLIC ROUTES
router.get('/', reviewController.listReviews);
router.get('/search', reviewController.searchReviews);
router.get('/:id', reviewController.getReview);

// PROTECTED ROUTES
router.post('/', ...protectRoute(['customer', 'admin', 'staff']), reviewController.createReview);
router.put('/:id', ...protectRoute(['customer', 'admin', 'staff']), reviewController.updateReview);
router.delete('/:id', ...protectRoute(['customer', 'admin', 'staff']), reviewController.deleteOrHideReview);

// Admin manage routes
router.get('/manage', ...protectRoute(['admin', 'staff']), reviewController.listReviews);

module.exports = router;
