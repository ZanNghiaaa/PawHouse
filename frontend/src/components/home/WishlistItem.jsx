// frontend/src/components/home/WishlistItem.jsx
import React from "react";

export default function WishlistItem({ item, onRemove, onMoveToCart }) {
  const itemId = item?._id || item?.id;
  const variation = item?.product_variation_id || item?.variation_id;
  const product = variation?.product_id || variation?.productId;
  
  return (
    <div className="grid grid-cols-5 items-center py-4 border-b">
      <div className="col-span-2 flex items-center gap-4">
        <img
          src={variation?.image || product?.images?.[0]?.url || "/placeholder.png"}
          alt={variation?.name || product?.name || "Product"}
          className="w-20 h-20 object-cover rounded-md border"
        />
        <div>
          <p className="font-medium text-gray-800">
            {variation?.name || product?.name || "Sản phẩm"}
          </p>
          <p className="text-sm text-gray-500">
            {variation?.price?.toLocaleString("vi-VN") || 0}₫
          </p>
          {item?.note && (
            <p className="text-xs text-gray-400 mt-1 italic">{item.note}</p>
          )}
        </div>
      </div>

      <div className="text-gray-600 text-sm">
        {item?.is_purchased ? (
          <span className="text-green-600 font-medium">Đã mua</span>
        ) : (
          <span>Còn hàng</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onMoveToCart(itemId)}
          className="px-4 py-2 bg-[#846551] text-white rounded hover:bg-[#6d5041] transition text-sm font-medium"
        >
          Thêm vào giỏ
        </button>
      </div>

      <button
        onClick={() => onRemove(itemId)}
        className="text-gray-400 hover:text-red-500 text-xl transition"
        title="Xóa khỏi wishlist"
      >
        ×
      </button>
    </div>
  );
}

