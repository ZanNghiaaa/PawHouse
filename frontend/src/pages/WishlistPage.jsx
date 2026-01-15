// Lê Nhựt Hào
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header, Footer } from "../components/layout";
import WishlistItem from "../components/home/WishlistItem";
import { wishlistApi } from "../services/api";
import { STORAGE_KEYS } from "../utils/constants";

export default function WishlistPage() {
  const navigate = useNavigate();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 0,
  });

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (!token) {
      alert("Vui lòng đăng nhập để xem wishlist");
      navigate("/login");
      return;
    }
    fetchWishlist();
  }, [navigate]);

  // Fetch wishlist data
  const fetchWishlist = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      const response = await wishlistApi.getWishlist({
        page,
        limit: pagination.limit,
      });
      if (response.status === "success" && response.data) {
        setWishlistItems(response.data);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } else {
        setWishlistItems([]);
      }
    } catch (err) {
      console.error("Failed to fetch wishlist:", err);
      if (err.status !== 404) {
        setError("Không thể tải wishlist. Vui lòng thử lại.");
      }
      setWishlistItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle remove item
  const handleRemove = async (itemId) => {
    try {
      if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này khỏi wishlist?")) {
        return;
      }

      await wishlistApi.removeItem(itemId);
      await fetchWishlist(pagination.page); // Refresh wishlist
    } catch (err) {
      console.error("Failed to remove item:", err);
      alert(err.data?.message || "Không thể xóa sản phẩm");
    }
  };

  // Handle move to cart
  const handleMoveToCart = async (itemId) => {
    try {
      await wishlistApi.moveToCart(itemId);
      alert("Đã thêm vào giỏ hàng!");
      await fetchWishlist(pagination.page); // Refresh wishlist
    } catch (err) {
      console.error("Failed to move to cart:", err);
      alert(err.data?.message || "Không thể thêm vào giỏ hàng");
    }
  };

  // Handle clear wishlist
  const handleClearWishlist = async () => {
    try {
      if (!confirm("Bạn có chắc chắn muốn xóa tất cả sản phẩm khỏi wishlist?")) {
        return;
      }

      await wishlistApi.clearWishlist();
      setWishlistItems([]);
      setPagination((prev) => ({ ...prev, total: 0, totalPages: 0 }));
    } catch (err) {
      console.error("Failed to clear wishlist:", err);
      alert(err.data?.message || "Không thể xóa wishlist");
    }
  };

  // Calculate total value
  const calculateTotal = () => {
    return wishlistItems.reduce((sum, item) => {
      const variation = item?.product_variation_id || item?.variation_id;
      return sum + (variation?.price || 0);
    }, 0);
  };

  const total = calculateTotal();

  if (loading) {
    return (
      <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="text-center">
            <p className="text-gray-600">Đang tải wishlist...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="font-['Inter',sans-serif] bg-gray-50 min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Wishlist</h1>
          <p className="text-gray-600">
            {wishlistItems.length > 0
              ? `${pagination.total || wishlistItems.length} sản phẩm trong wishlist`
              : "Wishlist của bạn đang trống"}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {wishlistItems.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">❤️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Wishlist trống
            </h2>
            <p className="text-gray-600 mb-6">
              Bạn chưa có sản phẩm nào trong wishlist
            </p>
            <button
              onClick={() => navigate("/")}
              className="bg-[#846551] text-white px-6 py-3 rounded-lg hover:bg-[#6d5041] transition"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Wishlist Items */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b">
                <span className="text-gray-700 font-medium">
                  Tất cả ({pagination.total || wishlistItems.length})
                </span>
                <button
                  onClick={handleClearWishlist}
                  className="text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  Xóa tất cả
                </button>
              </div>

              {/* Wishlist Items List */}
              <div className="space-y-4">
                {wishlistItems.map((item) => (
                  <WishlistItem
                    key={item._id}
                    item={item}
                    onRemove={handleRemove}
                    onMoveToCart={handleMoveToCart}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  <button
                    onClick={() => fetchWishlist(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Trước
                  </button>
                  <span className="text-gray-600">
                    Trang {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => fetchWishlist(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                    className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Sau
                  </button>
                </div>
              )}
            </div>

            {/* Wishlist Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-32">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Tóm tắt
                </h2>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Số lượng sản phẩm:</span>
                    <span className="font-medium">
                      {pagination.total || wishlistItems.length}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-900 font-bold text-lg pt-3 border-t">
                    <span>Tổng giá trị:</span>
                    <span>{total.toLocaleString("vi-VN")}₫</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate("/")}
                  className="w-full bg-[#846551] text-white px-6 py-3 rounded-lg hover:bg-[#6d5041] transition font-medium"
                >
                  Tiếp tục mua sắm
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

