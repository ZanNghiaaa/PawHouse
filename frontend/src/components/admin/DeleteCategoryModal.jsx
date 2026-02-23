import { useState } from "react";

export default function DeleteCategoryModal({ category, onConfirm, onCancel }) {
  const [loading, setLoading] = useState(false);
  const [deleteText, setDeleteText] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (deleteText.toLowerCase() !== "delete") {
      return;
    }

    setLoading(true);
    try {
      await onConfirm(category._id);
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setLoading(false);
    }
  };

  const isDeleteConfirmed = deleteText.toLowerCase() === "delete";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center gap-4">
            <div className="text-5xl">⚠️</div>
            <div>
              <h2 className="text-2xl font-bold">Xóa danh mục</h2>
              <p className="text-red-100 text-sm mt-1">
                Hành động này không thể hoàn tác
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Category Info */}
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="text-3xl flex-shrink-0">📁</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 text-lg truncate">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-600 font-mono truncate mt-1">
                  {category.slug}
                </p>
                {category.description && (
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                    {category.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
            <div className="flex items-start gap-3">
              <div className="text-2xl flex-shrink-0">⚠️</div>
              <div className="flex-1">
                <h4 className="font-semibold text-yellow-800 mb-2">
                  Cảnh báo quan trọng:
                </h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Danh mục sẽ bị xóa vĩnh viễn</li>
                  <li>• Không thể khôi phục sau khi xóa</li>
                  <li>• Các sản phẩm thuộc danh mục này sẽ không bị xóa</li>
                  <li>• Không thể xóa nếu có danh mục con</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Confirmation Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Để xác nhận, vui lòng nhập <span className="text-red-600 font-mono">DELETE</span>:
            </label>
            <input
              type="text"
              value={deleteText}
              onChange={(e) => setDeleteText(e.target.value)}
              placeholder="Nhập DELETE để xác nhận"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent font-mono"
              disabled={loading}
              autoFocus
            />
            {deleteText && !isDeleteConfirmed && (
              <p className="text-sm text-red-500 mt-2">
                ⚠️ Vui lòng nhập chính xác "DELETE"
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition"
              disabled={loading}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={!isDeleteConfirmed || loading}
              className={`flex-1 px-6 py-3 font-semibold rounded-xl transition ${
                isDeleteConfirmed && !loading
                  ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⏳</span>
                  Đang xóa...
                </span>
              ) : (
                "🗑️ Xóa danh mục"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
