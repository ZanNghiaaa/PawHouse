import { useState, useEffect } from "react";
import { postApi } from "../../services/api";

export default function UserPostForm({ post = null, onSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    content: "",
    coverImageUrl: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (post) {
      setFormData({
        title: post.title || "",
        excerpt: post.excerpt || "",
        content: post.content || "",
        coverImageUrl: post.coverImageUrl || "",
      });
    }
  }, [post]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!formData.title.trim()) {
        throw new Error("Vui lòng nhập tiêu đề");
      }
      if (!formData.content.trim()) {
        throw new Error("Vui lòng nhập nội dung");
      }

      if (post) {
        // Use updateMyPost for user's own posts
        await postApi.updateMyPost(post._id, formData);
      } else {
        await postApi.create(formData);
      }

      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-sm">
        <p className="font-semibold">📝 Lưu ý:</p>
        <p className="mt-1">
          Bài viết của bạn sẽ được lưu dưới dạng <strong>bản nháp</strong> và
          cần được quản trị viên phê duyệt trước khi xuất bản công khai.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tiêu đề <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Nhập tiêu đề bài viết..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Mô tả ngắn
        </label>
        <textarea
          name="excerpt"
          value={formData.excerpt}
          onChange={handleChange}
          placeholder="Nhập mô tả ngắn về bài viết..."
          rows="2"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          URL hình ảnh
        </label>
        <input
          type="url"
          name="coverImageUrl"
          value={formData.coverImageUrl}
          onChange={handleChange}
          placeholder="https://example.com/image.jpg"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
        {formData.coverImageUrl && (
          <div className="mt-3">
            <img
              src={formData.coverImageUrl}
              alt="Preview"
              className="h-48 w-full object-cover rounded-lg border border-gray-200"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = '<div class="h-48 w-full bg-red-50 border-2 border-red-200 rounded-lg flex items-center justify-center text-red-600"><div class="text-center"><span class="text-3xl">🚫</span><p class="mt-2 font-medium">URL ảnh không hợp lệ</p></div></div>';
              }}
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nội dung <span className="text-red-500">*</span>
        </label>
        <textarea
          name="content"
          value={formData.content}
          onChange={handleChange}
          placeholder="Nhập nội dung bài viết... (Hỗ trợ Markdown)"
          rows="12"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono text-sm"
          required
        />
        <p className="mt-2 text-xs text-gray-500">
          💡 Gợi ý: Bạn có thể sử dụng Markdown để định dạng văn bản (# tiêu đề, **in đậm**, *in nghiêng*, - danh sách)
        </p>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? "Đang xử lý..." : post ? "Cập nhật" : "Gửi bài viết"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition"
          >
            Hủy
          </button>
        )}
      </div>
    </form>
  );
}
