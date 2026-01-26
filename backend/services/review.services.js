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

        // Order validation: require a completed order for this user+product
        // For now, we'll check if user has any completed order with this product
        // In the future, can be more strict to require specific order
        let orderSuccessful = false;
        let foundOrderId = null;

        try {
            const Order = require('../models/Order');
            
            // Check if user has any completed order containing this product
            const SUCCESS_ORDER_STATUSES = ['completed', 'shipping']; // Allow reviews for completed or shipping orders
            
            const orders = await Order.find({
                userId: userId,
                status: { $in: SUCCESS_ORDER_STATUSES }
            }).populate('items.variationId');

            // Check if any order contains this product
            for (const order of orders) {
                if (order.items && order.items.length > 0) {
                    const hasProduct = order.items.some(item => {
                        const variation = item.variationId || item.variation_id;
                        const productId = variation?.product_id?._id || variation?.product_id;
                        return productId && productId.toString() === target_id.toString();
                    });
                    
                    if (hasProduct) {
                        orderSuccessful = true;
                        foundOrderId = order._id;
                        break;
                    }
                }
            }
        } catch (e) {
            // Order model not found or error → development mode: allow review creation
            console.log('Order validation skipped:', e.message);
            orderSuccessful = true; // Allow reviews in development
        }

        // Admin bypass
        if (userRole === 'admin' || userRole === 'staff') {
            orderSuccessful = true;
        }
        
        // For now, allow reviews even without order (can be stricter later)
        // Uncomment below to require order:
        // if (!orderSuccessful) {
        //     throw new Error('You must purchase this product before reviewing');
        // }

        // Check if user already reviewed this target
        const existingReview = await ProductReview.findOne({
            userId: userId,
            productId: target_id,
            isVisible: { $ne: false }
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

        const review = await ProductReview.create({
            userId: userId,
            productId: target_id,
            orderId: foundOrderId || null,
            rating: reviewData.rating,
            title: reviewData.title || null,
            content: reviewData.content || '',
            isVisible: true
        });

        await review.populate('userId', 'email profile.fullName');
        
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
            sort = '-createdAt'
        } = filters;

        const query = {};

        // Basic filters - map to ProductReview model fields
        if (target_id) {
            // Check if target_id is a valid ObjectId or a slug
            const mongoose = require('mongoose');
            if (mongoose.Types.ObjectId.isValid(target_id) && /^[0-9a-fA-F]{24}$/.test(target_id)) {
                // It's a valid ObjectId
                query.productId = target_id;
            } else {
                // It's likely a slug, find the product first
                try {
                    const product = await Product.findOne({ slug: target_id });
                    if (product) {
                        query.productId = product._id;
                    } else {
                        // Product not found, return empty results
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
                     // Return empty if error occurs during product lookup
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
        // - Admin/Staff: can view all or filter by visibility
        // - User/Guest: only visible
        if (userRole === 'admin' || userRole === 'staff') {
            if (status === 'hidden') query.isVisible = false;
            else if (status === 'visible') query.isVisible = true;
            // If no status, show all
        } else {
            query.isVisible = true; // Only show visible reviews for regular users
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
                .populate('userId', 'email profile.fullName')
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
        if (userRole !== 'admin' && userRole !== 'staff') {
            query.isVisible = true;
        }

        const review = await ProductReview.findOne(query)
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
 * 4. Edit Review - Cho phép người viết cập nhật trải nghiệm hoặc chỉnh sửa lỗi
 */
exports.updateReview = async (reviewId, updateData, userId, userRole) => {
    try {
        const review = await ProductReview.findById(reviewId);
        
        if (!review) {
            throw new Error('Review not found');
        }

        // Check ownership - owner can edit their review, admin can edit any review
        if (review.userId.toString() !== userId.toString() && userRole !== 'admin' && userRole !== 'staff') {
            throw new Error('You can only edit your own reviews');
        }

        // Check if review is still editable (not hidden)
        if (review.isVisible === false && userRole !== 'admin' && userRole !== 'staff') {
            throw new Error('Cannot edit hidden review');
        }

        // Update allowed fields
        const allowedFields = ['rating', 'title', 'content'];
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
        ).populate('userId', 'email profile.fullName');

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

        if (userRole === 'admin' || userRole === 'staff') {
            // Admin/Staff toggles visibility: hidden <-> visible
            updateData.isVisible = !review.isVisible;
        } else {
            // User can only hide their own review (not hard-delete)
            if (review.userId.toString() !== userId.toString()) {
                throw new Error('You can only delete your own reviews');
            }
            updateData.isVisible = false;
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

        // Visibility filter based on role
        if (userRole !== 'admin' && userRole !== 'staff') {
            query.$and.push({ isVisible: true });
        }

        const skip = (page - 1) * limit;

        const [reviews, total] = await Promise.all([
            ProductReview.find(query)
                .populate('userId', 'email profile.fullName')
                .sort({ createdAt: -1 })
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
