// Lê Nhựt Hào
import React from "react";

export default function ReviewList({ reviews, currentUserId, onEdit, onDelete }) {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Chưa có đánh giá nào cho sản phẩm này</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reviews.map((review) => {
        const isOwner = currentUserId && review.userId?._id === currentUserId;
        
        return (
          <div key={review._id} className="border-b pb-6 last:border-b-0">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-600 font-semibold">
                    {review.userId?.profile?.fullName?.charAt(0)?.toUpperCase() ||
                      review.userId?.email?.charAt(0)?.toUpperCase() ||
                      "U"}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {review.userId?.profile?.fullName || review.userId?.email || "Người dùng"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(review.createdAt || review.created_at).toLocaleDateString("vi-VN")}
                  </p>
                </div>
              </div>
              
              {isOwner && (
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(review)}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => onDelete(review._id)}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Xóa
                  </button>
                </div>
              )}
            </div>

            <div className="flex gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={
                    i < (review.rating || 0)
                      ? "text-amber-400"
                      : "text-gray-300"
                  }
                >
                  ⭐
                </span>
              ))}
            </div>

            {review.title && (
              <h4 className="font-semibold text-gray-900 mb-2">{review.title}</h4>
            )}

            {review.content && (
              <p className="text-gray-700">{review.content}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

