// Lê Nhựt Hào
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Header, Footer } from "../components/layout";
import ReviewList from "../components/product/ReviewList";
import ReviewForm from "../components/product/ReviewForm";
import { productApi, reviewApi, cartApi, wishlistApi } from "../services/api";
import { useAddToCart } from "../hooks/useAddToCart";
import { STORAGE_KEYS } from "../utils/constants";
import Toast from "../components/layout/Toast";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useAddToCart();
  
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
      const userStr = localStorage.getItem(STORAGE_KEYS.USER);
      if (userStr) {
        try {
          setCurrentUser(JSON.parse(userStr));
        } catch (e) {
          console.error("Failed to parse user:", e);
        }
      }
    }
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError(null);
<<<<<<< HEAD
      const response = await productApi.getById(id);
      
      if (response.product) {
        setProduct(response.product);
        // Select first active variation
        const activeVariation = response.product.variations?.find(
          (v) => v.status === "active" && !v.isDeleted
        ) || response.product.variations?.[0];
=======
      
      // Check if id is a valid ObjectId or a slug
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
      let response;
      
      if (isObjectId) {
        response = await productApi.getById(id);
      } else {
        // It's a slug
        response = await productApi.getBySlug(id);
      }
      
      if (response.product) {
        setProduct(response.product);
        // Select first active variation, or create a default one if none exist
        let activeVariation = response.product.variations?.find(
          (v) => v.status === "active" && !v.isDeleted
        ) || response.product.variations?.[0];
        
        // If no variations exist, create a default variation object for this product
        if (!activeVariation && response.product._id) {
          activeVariation = {
            _id: response.product._id,
            name: response.product.name,
            price: 0,
            stock: 0,
            status: 'active'
          };
        }
        
>>>>>>> master
        setSelectedVariation(activeVariation);
      } else {
        setError("Không tìm thấy sản phẩm");
      }
    } catch (err) {
      console.error("Failed to fetch product:", err);
      setError("Không thể tải thông tin sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewApi.getReviews({
<<<<<<< HEAD
        target_id: id, // productId
=======
        target_id: id, // Can be productId or slug, backend will handle it
>>>>>>> master
      });
      
      if (response.success && response.data) {
        setReviews(response.data.reviews || response.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    }
  };

  const handleAddToCart = async () => {
<<<<<<< HEAD
    if (!selectedVariation) {
      setToast({
        type: "error",
        title: "Lỗi",
        message: "Vui lòng chọn biến thể sản phẩm",
=======
    // Variation should always exist (either real or default)
    if (!selectedVariation || !selectedVariation._id) {
      setToast({
        type: "error",
        title: "Lỗi",
        message: "Không thể xác định sản phẩm. Vui lòng tải lại trang.",
>>>>>>> master
      });
      return;
    }

    const result = await addToCart(selectedVariation._id, 1);
    if (result.success) {
      setToast({
        type: "success",
        title: "Thành công!",
        message: result.message,
      });
    } else {
      setToast({
        type: "error",
        title: "Lỗi",
        message: result.message,
      });
    }
  };

  const handleAddToWishlist = async () => {
<<<<<<< HEAD
    if (!selectedVariation) {
      setToast({
        type: "error",
        title: "Lỗi",
        message: "Vui lòng chọn biến thể sản phẩm",
=======
    if (!selectedVariation || !selectedVariation._id) {
      setToast({
        type: "error",
        title: "Lỗi",
        message: "Không thể xác định sản phẩm. Vui lòng tải lại trang.",
>>>>>>> master
      });
      return;
    }

    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (!token) {
      setToast({
        type: "error",
        title: "Cần đăng nhập",
        message: "Vui lòng đăng nhập để thêm vào wishlist",
      });
      return;
    }

    try {
      await wishlistApi.addToWishlist({
        product_variation_id: selectedVariation._id,
      });
      setToast({
        type: "success",
        title: "Thành công!",
        message: "Đã thêm vào wishlist",
      });
    } catch (error) {
      setToast({
        type: "error",
        title: "Lỗi",
        message: error.data?.message || "Không thể thêm vào wishlist",
      });
    }
  };

  const handleSubmitReview = async (reviewData) => {
    try {
      if (editingReview) {
        await reviewApi.updateReview(editingReview._id, reviewData);
        setToast({
          type: "success",
          title: "Thành công!",
          message: "Đã cập nhật đánh giá",
        });
      } else {
        await reviewApi.createReview(reviewData);
        setToast({
          type: "success",
          title: "Thành công!",
          message: "Đã thêm đánh giá",
        });
      }
      setShowReviewForm(false);
      setEditingReview(null);
      fetchReviews();
    } catch (error) {
      console.error("Failed to submit review:", error);
      setToast({
        type: "error",
        title: "Lỗi",
        message: error.data?.message || "Không thể gửi đánh giá",
      });
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!confirm("Bạn có chắc chắn muốn xóa đánh giá này?")) {
      return;
    }

    try {
      await reviewApi.deleteReview(reviewId);
      setToast({
        type: "success",
        title: "Thành công!",
        message: "Đã xóa đánh giá",
      });
      fetchReviews();
    } catch (error) {
      console.error("Failed to delete review:", error);
      setToast({
        type: "error",
        title: "Lỗi",
        message: error.data?.message || "Không thể xóa đánh giá",
      });
    }
  };

  // Calculate average rating
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length
      : 0;

  if (loading) {
    return (
      <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="text-center">
            <p className="text-gray-600">Đang tải sản phẩm...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {error || "Không tìm thấy sản phẩm"}
            </h2>
            <Link
              to="/"
              className="inline-block mt-4 bg-[#846551] text-white px-6 py-3 rounded-lg hover:bg-[#6d5041] transition"
            >
              Quay lại trang chủ
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const productImage = product.images?.[0]?.url || product.image || "/placeholder.png";
  const price = selectedVariation?.price || product.price || 0;
  const comparePrice = selectedVariation?.compareAtPrice || product.compareAtPrice;

  return (
    <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        {toast && (
          <Toast
            type={toast.type}
            title={toast.title}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}

        {/* Breadcrumb */}
        <div className="mb-6 text-sm text-gray-600">
          <Link to="/" className="hover:text-[#846551]">
            Trang chủ
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Product Image */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <img
              src={productImage}
              alt={product.name}
              className="w-full aspect-square object-cover rounded-lg"
            />
          </div>

          {/* Product Info */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={
                      i < Math.round(averageRating)
                        ? "text-amber-400"
                        : "text-gray-300"
                    }
                  >
                    ⭐
                  </span>
                ))}
              </div>
              <span className="text-sm text-gray-600">
                ({reviews.length} đánh giá)
              </span>
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="flex items-center gap-4">
                <span className="text-3xl font-bold text-[#846551]">
                  {price.toLocaleString("vi-VN")}₫
                </span>
                {comparePrice && comparePrice > price && (
                  <span className="text-xl text-gray-400 line-through">
                    {comparePrice.toLocaleString("vi-VN")}₫
                  </span>
                )}
              </div>
            </div>

            {/* Variations */}
            {product.variations && product.variations.length > 1 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chọn biến thể:
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variations
                    .filter((v) => v.status === "active" && !v.isDeleted)
<<<<<<< HEAD
                    .map((variation) => (
                      <button
                        key={variation._id}
=======
                    .map((variation, index) => (
                      <button
                        key={variation._id || index}
>>>>>>> master
                        onClick={() => setSelectedVariation(variation)}
                        className={`px-4 py-2 border rounded-lg transition ${
                          selectedVariation?._id === variation._id
                            ? "border-[#846551] bg-[#846551] text-white"
                            : "border-gray-300 hover:border-[#846551]"
                        }`}
                      >
                        {variation.name || `Biến thể ${variation.sku}`}
                        <span className="ml-2">
                          {variation.price.toLocaleString("vi-VN")}₫
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Description */}
            {product.description && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Mô tả:</h3>
                <p className="text-gray-600">{product.description}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={handleAddToCart}
                disabled={!selectedVariation}
                className="flex-1 bg-[#846551] text-white px-6 py-3 rounded-lg hover:bg-[#6d5041] transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Thêm vào giỏ hàng
              </button>
              <button
                onClick={handleAddToWishlist}
                disabled={!selectedVariation}
                className="px-6 py-3 border border-[#846551] text-[#846551] rounded-lg hover:bg-[#846551] hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ❤️
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Đánh giá sản phẩm ({reviews.length})
            </h2>
            {currentUser && !showReviewForm && (
              <button
                onClick={() => setShowReviewForm(true)}
                className="px-4 py-2 bg-[#846551] text-white rounded-lg hover:bg-[#6d5041] transition font-medium"
              >
                Viết đánh giá
              </button>
            )}
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <div className="mb-8">
              <ReviewForm
                productId={id}
                onSubmit={handleSubmitReview}
                onCancel={() => {
                  setShowReviewForm(false);
                  setEditingReview(null);
                }}
                initialData={editingReview}
              />
            </div>
          )}

          {/* Review List */}
          <ReviewList
            reviews={reviews}
            currentUserId={currentUser?._id || currentUser?.id}
            onEdit={handleEditReview}
            onDelete={handleDeleteReview}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}

