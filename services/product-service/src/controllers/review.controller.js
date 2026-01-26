const reviewService = require('../services/review.service');

exports.createReview = async (req, res, next) => {
    try {
        const userId = req.user.userId; // auth middleware puts payload in req.user
        const userRole = (req.user.roles && req.user.roles[0]) || 'customer';
        
        const review = await reviewService.createReview(req.body, userId, userRole);
        
        res.status(201).json({
            success: true,
            message: 'Review created successfully',
            data: review
        });
    } catch (error) {
        console.error("Create review error:", error);
        res.status(400).json({ error: error.message });
    }
};

exports.listReviews = async (req, res, next) => {
    try {
        const userRole = req.user ? ((req.user.roles && req.user.roles[0]) || 'customer') : 'guest';
        
        const result = await reviewService.getAllReviews(req.query, userRole);
        
        res.status(200).json({
            success: true,
            message: 'Reviews retrieved successfully',
            data: result
        });
    } catch (error) {
        console.error("List reviews error:", error);
        res.status(500).json({ error: error.message });
    }
};

exports.getReview = async (req, res, next) => {
    try {
        const userRole = req.user ? ((req.user.roles && req.user.roles[0]) || 'customer') : 'guest';
        
        const review = await reviewService.getReviewById(req.params.id, userRole);
        
        res.status(200).json({
            success: true,
            message: 'Review retrieved successfully',
            data: review
        });
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

exports.updateReview = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const userRole = (req.user.roles && req.user.roles[0]) || 'customer';
        
        const review = await reviewService.updateReview(
            req.params.id, 
            req.body, 
            userId, 
            userRole
        );
        
        res.status(200).json({
            success: true,
            message: 'Review updated successfully',
            data: review
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.deleteOrHideReview = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const userRole = (req.user.roles && req.user.roles[0]) || 'customer';
        
        const result = await reviewService.deleteOrHideReview(
            req.params.id, 
            userId, 
            userRole
        );
        
        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Stub for search reviews
exports.searchReviews = async (req, res) => {
    // Reuse listReviews with search params
    return exports.listReviews(req, res);
};
