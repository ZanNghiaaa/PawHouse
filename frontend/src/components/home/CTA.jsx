export default function CTA() {
  return (
    <section className="py-20 bg-gradient-to-r from-orange-500 to-amber-500 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">Đăng Ký Nhận Ưu Đãi Độc Quyền</h2>
        <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
          Nhận ngay voucher giảm 50K cho đơn hàng đầu tiên và cập nhật khuyến mãi hấp dẫn!
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
          <input
            type="email"
            placeholder="Nhập email của bạn..."
            className="flex-1 px-6 py-4 rounded-full text-gray-900 focus:outline-none focus:ring-4 focus:ring-white/30"
          />
          <button className="px-8 py-4 bg-gray-900 text-white font-semibold rounded-full hover:bg-gray-800 transition-colors">
            Đăng Ký
          </button>
        </div>
      </div>
    </section>
  )
}
