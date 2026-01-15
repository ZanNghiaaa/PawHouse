const express = require("express");
const wishlistController = require("../controllers/wishlist.controller");
const router = express.Router();
const {protectRoute} = require('../middlewares/auth');



router.post('/', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.addToWishlist);
router.get('/', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.getWishlist);
router.delete('/delete/:id', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.removeWishlistItem);
router.delete('/clear', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.clearAllWishlist);
router.patch('/:id/move-to-cart', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.moveToCart);
router.patch('/:id/move-to-group', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.moveToGroup);
router.patch('/:id/mask-as-purchased', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.markAsPurchased);

// Wishlist groups
router.get('/groups', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.getGroups);
router.post('/groups/create', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.createGroup);
router.post('/share/:groupId', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.shareWishlistGroup);
router.get('/shared/:groupId', wishlistController.getSharedWishlistGroup);
router.delete('/groups/delete/:groupId', ...protectRoute(['customer', 'admin', 'staff']), wishlistController.deleteGroup);

// Admin area - Manage all wishlists
router.get('/admin/all', ...protectRoute(['admin']), wishlistController.getAllWishlists);
router.get('/admin/user/:userId', ...protectRoute(['admin']), wishlistController.getWishlistByUserId);
router.delete('/admin/delete/:id', ...protectRoute(['admin']), wishlistController.adminRemoveWishlistItem);

module.exports = router;