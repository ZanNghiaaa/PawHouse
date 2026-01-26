const Review = require('../models/Review');
const Product = require('../models/Product');
require('../models/User'); // Register User model for population
const { uploadMultipleToCloudinary } = require('./cloudinary.service');
// const Order = require('../models/Order'); // Order service/model not available in product-service yet

/**
 * 1. Create Review
 */
exports.createReview = async (reviewData, userId, userRole) => {
    try {
        // Validate target exists
        const { target_type, target_id } = reviewData;
        let targetExists = false;
        
        if (target_type === 'product' || !target_type) { // Default to product
            const product = await Product.findById(target_id);
            targetExists = !!product;
        } else {
            throw new Error('Only product reviews are supported currently');
        }
        
        if (!targetExists) {
            throw new Error(`Product not found`);
        }

        // Order validation skipped for microservice migration (Order service might be separate)
        // In a real microservice env, we would call Order Service API to verify purchase.
        // For now, we allow reviews without strict order verification or assume frontend handles it.
        
        // Check if user already reviewed this target
        const existingReview = await Review.findOne({
            userId: userId,
            productId: target_id,
            isVisible: { $ne: false }
        });

        if (existingReview) {
            throw new Error('You have already reviewed this item');
        }

        // Handle images upload (base64 strings or URLs) - simplified
        let uploadedImageUrls = [];
        if (Array.isArray(reviewData.images) && reviewData.images.length > 0) {
            try {
                // Assuming cloudinary service is compatible
                uploadedImageUrls = await uploadMultipleToCloudinary(
                    reviewData.images,
                    'reviews'
                );
            } catch (e) {
                console.error("Image upload failed:", e);
                // Continue without blocking review creation
            }
        }

        const review = await Review.create({
            userId: userId,
            productId: target_id,
            rating: reviewData.rating,
            title: reviewData.title || null,
            content: reviewData.content || '',
            isVisible: true,
            images: uploadedImageUrls // If schema supported images
        });

        await review.populate('userId', 'email profile.fullName');
        
        return review;
    } catch (error) {
        throw new Error(`Error creating review: ${error.message}`);
    }
};

/**
 * 2. View Review List
 */
exports.getAllReviews = async (filters = {}, userRole = 'guest') => {
    try {
        const {
            target_id,
            user_id,
            status,
            min_rating,
            max_rating,
            page = 1,
            limit = 10,
            sort = '-createdAt'
        } = filters;

        const query = {};

        // Basic filters
        if (target_id) {
            const mongoose = require('mongoose');
            if (mongoose.Types.ObjectId.isValid(target_id) && /^[0-9a-fA-F]{24}$/.test(target_id)) {
                query.productId = target_id;
            } else {
                // Slug handling
                try {
                    const product = await Product.findOne({ slug: target_id });
                    if (product) {
                        query.productId = product._id;
                    } else {
                        return {
                            reviews: [],
                            pagination: {
                                current_page: parseInt(page),
                                total_pages: 0,
                                total_items: 0,
                                items_per_page: parseInt(limit)
                            }
                        };
                    }
                } catch (err) {
                     console.error("Error finding product by slug in review service:", err);
                     return {
                        reviews: [],
                        pagination: {
                            current_page: parseInt(page),
                            total_pages: 0,
                            total_items: 0,
                            items_per_page: parseInt(limit)
                        }
                    };
                }
            }
        }
        if (user_id) query.userId = user_id;

        // Rating range filter
        if (min_rating || max_rating) {
            query.rating = {};
            if (min_rating) query.rating.$gte = parseInt(min_rating);
            if (max_rating) query.rating.$lte = parseInt(max_rating);
        }

        // Visibility filter
        if (userRole === 'admin' || userRole === 'staff') {
            if (status === 'hidden') query.isVisible = false;
            else if (status === 'visible') query.isVisible = true;
        } else {
            query.isVisible = true;
        }

        const skip = (page - 1) * limit;
        const sortObj = {};
        if (sort.startsWith('-')) {
            sortObj[sort.substring(1)] = -1;
        } else {
            sortObj[sort] = 1;
        }

        const [reviews, total] = await Promise.all([
            Review.find(query)
                .populate('userId', 'email profile.fullName')
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit)),
            Review.countDocuments(query)
        ]);

        return {
            reviews,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: parseInt(limit)
            }
        };
    } catch (error) {
        throw new Error(`Error getting reviews: ${error.message}`);
    }
};

/**
 * 3. Get Review By ID
 */
exports.getReviewById = async (reviewId, userRole = 'guest') => {
    try {
        const query = { _id: reviewId };
        
        if (userRole !== 'admin' && userRole !== 'staff') {
            query.isVisible = true;
        }

        const review = await Review.findOne(query)
            .populate('userId', 'email profile.fullName');

        if (!review) {
            throw new Error('Review not found');
        }

        return review;
    } catch (error) {
        throw new Error(`Error getting review: ${error.message}`);
    }
};

/**
 * 4. Update Review
 */
exports.updateReview = async (reviewId, updateData, userId, userRole) => {
    try {
        const review = await Review.findById(reviewId);
        
        if (!review) {
            throw new Error('Review not found');
        }

        if (review.userId.toString() !== userId.toString() && userRole !== 'admin' && userRole !== 'staff') {
            throw new Error('You can only edit your own reviews');
        }

        if (review.isVisible === false && userRole !== 'admin' && userRole !== 'staff') {
            throw new Error('Cannot edit hidden review');
        }

        const allowedFields = ['rating', 'title', 'content'];
        const updateFields = {};
        
        allowedFields.forEach(field => {
            if (updateData[field] !== undefined) {
                updateFields[field] = updateData[field];
            }
        });

        const updatedReview = await Review.findByIdAndUpdate(
            reviewId,
            updateFields,
            { new: true, runValidators: true }
        ).populate('userId', 'email profile.fullName');

        return updatedReview;
    } catch (error) {
        throw new Error(`Error updating review: ${error.message}`);
    }
};

/**
 * 5. Delete/Hide Review
 */
exports.deleteOrHideReview = async (reviewId, userId, userRole) => {
    try {
        const review = await Review.findById(reviewId);
        
        if (!review) {
            throw new Error('Review not found');
        }

        // Admin/Staff can hide/delete any review
        if (userRole === 'admin' || userRole === 'staff') {
            await Review.findByIdAndDelete(reviewId);
            return { message: 'Review deleted by admin' };
        }
        
        // Owner can delete their own review
        if (review.userId.toString() === userId.toString()) {
            await Review.findByIdAndDelete(reviewId);
            return { message: 'Review deleted' };
        }

        throw new Error('You do not have permission to delete this review');
    } catch (error) {
        throw new Error(`Error deleting review: ${error.message}`);
    }
};
