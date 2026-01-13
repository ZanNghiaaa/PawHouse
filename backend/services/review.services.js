const { ProductReview } = require('../models');
// const ReviewReply = require('../models/reviewReply.model');
const User = require('../models/User');
const Product = require('../models/Product');
// const Service = require('../models/Service'); // Service model not yet implemented
const { uploadMultipleToCloudinary } = require('./cloudinary.services');

/**
 * 1. Create Review - Thu thập phản hồi thực tế từ người dùng
 */
exports.createReview = async (reviewData, userId, userRole) => {
    try {
        // Validate target exists
        const { target_type, target_id } = reviewData;
        let targetExists = false;
        
        if (target_type === 'product') {
            const product = await Product.findById(target_id);
            targetExists = !!product;
        } else if (target_type === 'service') {
            // Service model not yet implemented
            targetExists = false;
            throw new Error('Service reviews are not yet supported');
        }
        
        if (!targetExists) {
            throw new Error(`${target_type} not found`);
        }

        // Order validation: if Order model exists, require a successful order for this user+target
        // If Order model is missing (feature not yet implemented) keep default behavior (allow reviews)
        let orderSuccessful = true;
        let foundOrderId = null;

        try {
            // load Order model only if present
            const Order = require('../models/order.model');

            // when Order model exists, be strict by default
            orderSuccessful = false;
            const SUCCESS_ORDER_STATUSES = ['delivered', 'completed', 'finished']; // adjust to your enum

            const order = await Order.findOne({
                user_id: userId,
                target_type,
                target_id,
                status: { $in: SUCCESS_ORDER_STATUSES }
            });

            if (order) {
                orderSuccessful = true;
                foundOrderId = order._id;
            }
        } catch (e) {
            // Order model not present → development mode: allow review creation
            orderSuccessful = true;
        }

        // Admin bypass
        if (userRole === 'admin') {
            orderSuccessful = true;
        }

        // Check if user already reviewed this target
        const existingReview = await ProductReview.findOne({
            user_id: userId,
            target_type,
            target_id,
            status: { $ne: 'deleted' }
        });

        if (existingReview) {
            throw new Error('You have already reviewed this item');
        }

        // Handle images upload (base64 strings or URLs)
        let uploadedImageUrls = [];
        if (Array.isArray(reviewData.images) && reviewData.images.length > 0) {
            try {
                uploadedImageUrls = await uploadMultipleToCloudinary(
                    reviewData.images,
                    'reviews'
                );
            } catch (e) {
                // Continue without blocking review creation
                uploadedImageUrls = [];
            }
        }

        const review = new ProductReview({
            ...reviewData,
            images: uploadedImageUrls,
            user_id: userId,
            created_by_role: userRole,
            // New reviews should appear on dashboard as "visible" by default
            // regardless of order check outcome. We still store order flags.
            status: 'visible',
            order_id: foundOrderId,
            order_successful: orderSuccessful
        });

        await review.save();
        
        await review.populate('user_id', 'name email');
        
        return review;
    } catch (error) {
        throw new Error(`Error creating review: ${error.message}`);
    }
};

/**
 * 2. View Review List - Giúp tham khảo tổng quan về ý kiến của cộng đồng
 */
exports.getAllReviews = async (filters = {}, userRole = 'guest') => {
    try {
        const {
            target_type,
            target_id,
            user_id,
            status,
            min_rating,
            max_rating,
            page = 1,
            limit = 10,
            sort = '-created_at'
        } = filters;

        const query = {};

        // Basic filters
        if (target_type) query.target_type = target_type;
        if (target_id) query.target_id = target_id;
        if (user_id) query.user_id = user_id;

        // Rating range filter
        if (min_rating || max_rating) {
            query.rating = {};
            if (min_rating) query.rating.$gte = parseInt(min_rating);
            if (max_rating) query.rating.$lte = parseInt(max_rating);
        }

        // Status filter
        // - Admin: can view all or filter by any status
        // - Staff/Veterinarian: can filter by provided status; default to visible if none provided
        // - User/Guest: only visible
        if (userRole === 'admin') {
            if (status) query.status = status;
        } else if (userRole === 'staff' || userRole === 'veterinarian') {
            query.status = status || 'visible';
        } else {
            query.status = 'visible';
        }

        const skip = (page - 1) * limit;
        const sortObj = {};
        if (sort.startsWith('-')) {
            sortObj[sort.substring(1)] = -1;
        } else {
            sortObj[sort] = 1;
        }

        const [reviews, total] = await Promise.all([
            ProductReview.find(query)
                .populate('user_id', 'name email')
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit)),
            ProductReview.countDocuments(query)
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
 * 3. View Review Detail - Giúp hiểu rõ trải nghiệm và chất lượng sản phẩm/dịch vụ
 */
exports.getReviewById = async (reviewId, userRole = 'guest') => {
    try {
        const query = { _id: reviewId };
        
        // Non-admin users can only see visible reviews
        if (userRole !== 'admin') {
            query.status = 'visible';
        }

        const review = await ProductReview.findOne(query)
            .populate('user_id', 'name email');

        if (!review) {
            throw new Error('Review not found');
        }

        return review;
    } catch (error) {
        throw new Error(`Error getting review: ${error.message}`);
    }
};

/**
 * 4. Edit Review - Cho phép người viết cập nhật trải nghiệm hoặc chỉnh sửa lỗi
 */
exports.updateReview = async (reviewId, updateData, userId, userRole) => {
    try {
        const review = await ProductReview.findById(reviewId);
        
        if (!review) {
            throw new Error('Review not found');
        }

        // Check ownership - owner can edit their review, admin can edit any review
        if (review.user_id.toString() !== userId.toString() && userRole !== 'admin') {
            throw new Error('You can only edit your own reviews');
        }

        // Check if review is still editable (not deleted)
        if (review.status === 'deleted') {
            throw new Error('Cannot edit deleted review');
        }

        // Update allowed fields
        const allowedFields = ['rating', 'title', 'content', 'images'];
        const updateFields = {};
        
        allowedFields.forEach(field => {
            if (updateData[field] !== undefined) {
                updateFields[field] = updateData[field];
            }
        });

        const updatedReview = await ProductReview.findByIdAndUpdate(
            reviewId,
            updateFields,
            { new: true, runValidators: true }
        ).populate('user_id', 'name email');

        return updatedReview;
    } catch (error) {
        throw new Error(`Error updating review: ${error.message}`);
    }
};

/**
 * 5. Delete Review / Ban Review - Giữ cho hệ thống review sạch và minh bạch
 */
exports.deleteOrHideReview = async (reviewId, userId, userRole) => {
    try {
        const review = await ProductReview.findById(reviewId);
        
        if (!review) {
            throw new Error('Review not found');
        }

        let updateData = {};

        if (userRole === 'admin') {
            // Admin toggles visibility: hidden <-> visible
            updateData.status = review.status === 'hidden' ? 'visible' : 'hidden';
        } else {
            // User/Staff/Veterinarian can only hide their own review (not hard-delete)
            if (review.user_id.toString() !== userId.toString()) {
                throw new Error('You can only delete your own reviews');
            }
            updateData.status = 'hidden';
        }

        const updatedReview = await ProductReview.findByIdAndUpdate(
            reviewId,
            updateData,
            { new: true }
        );

        return updatedReview;
    } catch (error) {
        throw new Error(`Error deleting/hiding review: ${error.message}`);
    }
};

/**
 * 6. Search Review - Giúp tìm nhanh nội dung mong muốn
 */
exports.searchReviews = async (searchQuery, filters = {}, userRole = 'guest') => {
    try {
        const { page = 1, limit = 10 } = filters;
        
        const query = {
            $and: [
                {
                    $or: [
                        { title: { $regex: searchQuery, $options: 'i' } },
                        { content: { $regex: searchQuery, $options: 'i' } }
                    ]
                }
            ]
        };

        // Status filter based on role
        if (userRole === 'admin') {
            // Admin can search all reviews
        } else {
            query.$and.push({ status: 'visible' });
        }

        const skip = (page - 1) * limit;

        const [reviews, total] = await Promise.all([
            ProductReview.find(query)
                .populate('user_id', 'name email')
                .sort({ created_at: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            ProductReview.countDocuments(query)
        ]);

        return {
            reviews,
            search_query: searchQuery,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: parseInt(limit)
            }
        };
    } catch (error) {
        throw new Error(`Error searching reviews: ${error.message}`);
    }
};

/**
 * 8. Reply to Review - Tăng tính tương tác, giải đáp thắc mắc, cải thiện dịch vụ
 */
exports.createReply = async (reviewId, replyData, userId, userRole) => {
    try {
        // Check if review exists and is visible
        const review = await ProductReview.findById(reviewId);

        if (!review) {
            throw new Error('Review not found or deleted');
        }

        // TODO: Implement ReviewReply model
        throw new Error('Reply feature is not yet implemented');
    } catch (error) {
        throw new Error(`Error creating reply: ${error.message}`);
    }
};

/**
 * Get replies for a review
 */
exports.getReplies = async (reviewId, filters = {}) => {
    try {
        const { page = 1, limit = 10 } = filters;

        // Check if review exists
        const review = await ProductReview.findById(reviewId);
        if (!review) {
            throw new Error('Review not found');
        }

        // TODO: Implement ReviewReply model
        return {
            replies: [],
            review_id: reviewId,
            pagination: {
                current_page: parseInt(page),
                total_pages: 0,
                total_items: 0,
                items_per_page: parseInt(limit)
            }
        };
    } catch (error) {
        throw new Error(`Error getting replies: ${error.message}`);
    }
};
