const products = [
  {
    id: 1,
    name: 'Royal Canin Adult Dog',
    price: '450.000',
    originalPrice: '520.000',
    image: 'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=400&h=400&fit=crop',
    category: 'Chó',
    badge: 'Bán chạy'
  },
  {
    id: 2,
    name: 'Whiskas Tuna Cat Food',
    price: '180.000',
    originalPrice: '220.000',
    image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400&h=400&fit=crop',
    category: 'Mèo',
    badge: 'Giảm 20%'
  },
  {
    id: 3,
    name: 'Pedigree Puppy Food',
    price: '320.000',
    originalPrice: '380.000',
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=400&fit=crop',
    category: 'Chó con',
    badge: 'Mới'
  },
  {
    id: 4,
    name: 'Me-O Kitten Food',
    price: '150.000',
    originalPrice: '190.000',
    image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&h=400&fit=crop',
    category: 'Mèo con',
    badge: 'Hot'
  },
  {
    id: 5,
    name: 'Snack Thưởng Cho Chó',
    price: '85.000',
    originalPrice: '110.000',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop',
    category: 'Snack',
    badge: 'Yêu thích'
  },
  {
    id: 6,
    name: 'Pate Mèo Cao Cấp',
    price: '45.000',
    originalPrice: '60.000',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=400&fit=crop',
    category: 'Pate',
    badge: 'Giảm 25%'
  }
]

export default function FeaturedProducts() {
  return (
    <section className="py-20 bg-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Sản Phẩm Nổi Bật</h2>
            <p className="text-gray-600">Được khách hàng yêu thích nhất</p>
          </div>
          <button className="px-6 py-3 border-2 border-orange-500 text-orange-500 font-semibold rounded-full hover:bg-orange-500 hover:text-white transition-all">
            Xem tất cả →
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {products.map((product, index) => (
            <div
              key={product.id}
              className="group bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="relative overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-3 py-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-semibold rounded-full">
                  {product.badge}
                </span>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button className="p-3 bg-white rounded-full hover:bg-orange-500 hover:text-white transition-colors">🛒</button>
                  <button className="p-3 bg-white rounded-full hover:bg-orange-500 hover:text-white transition-colors">❤️</button>
                </div>
              </div>
              <div className="p-4">
                <span className="text-xs text-orange-500 font-medium">{product.category}</span>
                <h3 className="font-semibold text-gray-900 mt-1 mb-2 line-clamp-2">{product.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-orange-500">{product.price}đ</span>
                  <span className="text-sm text-gray-400 line-through">{product.originalPrice}đ</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
