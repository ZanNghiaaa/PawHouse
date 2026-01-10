const categories = [
  { name: 'Thức ăn chó', icon: '🐕', count: 150 },
  { name: 'Thức ăn mèo', icon: '🐈', count: 120 },
  { name: 'Snack & Bánh', icon: '🦴', count: 80 },
  { name: 'Phụ kiện', icon: '🎀', count: 200 },
  { name: 'Đồ chơi', icon: '🎾', count: 95 },
  { name: 'Chăm sóc', icon: '🧴', count: 60 }
]

export default function Categories() {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Danh Mục Sản Phẩm</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Khám phá đa dạng sản phẩm chất lượng cao dành cho thú cưng của bạn
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category, index) => (
            <button
              key={category.name}
              className="group p-6 bg-white rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span className="text-4xl block mb-3 group-hover:scale-125 transition-transform duration-300">
                {category.icon}
              </span>
              <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
              <p className="text-sm text-orange-500">{category.count} sản phẩm</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
