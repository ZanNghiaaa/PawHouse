// Lê Nhựt Hào
import React, { useState } from "react";

export default function ReviewForm({ productId, onSubmit, onCancel, initialData = null }) {
  const [formData, setFormData] = useState({
    rating: initialData?.rating || 5,
    title: initialData?.title || "",
    content: initialData?.content || "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.rating || !formData.content.trim()) {
      alert("Vui lòng điền đầy đủ thông tin (đánh giá và nội dung)");
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        target_type: "product",
        target_id: productId,
        rating: formData.rating,
        title: formData.title,
        content: formData.content,
      });
      
      // Reset form if not editing
      if (!initialData) {
        setFormData({
          rating: 5,
          title: "",
          content: "",
        });
      }
    } catch (error) {
      console.error("Failed to submit review:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {initialData ? "Chỉnh sửa đánh giá" : "Viết đánh giá"}
      </h3>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Đánh giá <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, rating }))}
              className={`text-2xl transition ${
                rating <= formData.rating
                  ? "text-amber-400"
                  : "text-gray-300"
              }`}
            >
              ⭐
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tiêu đề (tùy chọn)
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, title: e.target.value }))
          }
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#846551] focus:border-transparent"
          placeholder="Tiêu đề đánh giá"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nội dung đánh giá <span className="text-red-500">*</span>
        </label>
        <textarea
          value={formData.content}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, content: e.target.value }))
          }
          required
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#846551] focus:border-transparent"
          placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-[#846551] text-white rounded-lg hover:bg-[#6d5041] transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Đang xử lý..." : initialData ? "Cập nhật" : "Gửi đánh giá"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Hủy
          </button>
        )}
      </div>
    </form>
  );
}

