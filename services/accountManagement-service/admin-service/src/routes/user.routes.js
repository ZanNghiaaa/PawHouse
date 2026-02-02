const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

// All routes require admin role
router.use(authenticate, authorize(['admin']));

// User management routes
router.get('/', userController.getAllUsers);
router.get('/search', userController.searchUsers);
router.get('/:id', userController.getUserById);
router.put('/:id/roles', userController.assignRoles);
router.post('/:id/ban', userController.banUser);
router.delete('/:id/ban', userController.unbanUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
