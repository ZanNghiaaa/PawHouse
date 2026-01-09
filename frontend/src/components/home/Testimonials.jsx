const testimonials = [
  {
    name: 'Nguyễn Thị Mai',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    rating: 5,
    comment: 'Sản phẩm chất lượng, giao hàng nhanh. Mèo nhà mình rất thích!',
    pet: '🐱 Mèo Mimi'
  },
  {
    name: 'Trần Văn Hùng',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    rating: 5,
    comment: 'Đặt hàng buổi sáng, chiều đã nhận. Giá cả hợp lý, sẽ ủng hộ tiếp!',
    pet: '🐕 Chó Lucky'
  },
  {
    name: 'Lê Thị Hoa',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    rating: 5,
    comment: 'Nhân viên tư vấn nhiệt tình, sản phẩm đa dạng. Rất hài lòng!',
    pet: '🐕 Chó Bông'
  }
]

export default function Testimonials() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Khách Hàng Nói Gì?</h2>
          <p className="text-gray-600">Hơn 10,000+ khách hàng hài lòng với dịch vụ của chúng tôi</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((item, index) => (
            <div
              key={item.name}
              className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl hover:shadow-xl transition-all duration-300"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-4 mb-4">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-14 h-14 rounded-full object-cover ring-4 ring-orange-200"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">{item.name}</h4>
                  <p className="text-sm text-gray-500">{item.pet}</p>
                </div>
              </div>
              <div className="flex gap-1 mb-3">
                {[...Array(item.rating)].map((_, i) => (
                  <span key={i} className="text-amber-400">
                    ⭐
                  </span>
                ))}
              </div>
              <p className="text-gray-600 italic">"{item.comment}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
