import { useState, useEffect } from 'react'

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

const categories = [
  { name: 'Thức ăn chó', icon: '🐕', count: 150 },
  { name: 'Thức ăn mèo', icon: '🐈', count: 120 },
  { name: 'Snack & Bánh', icon: '🦴', count: 80 },
  { name: 'Phụ kiện', icon: '🎀', count: 200 },
  { name: 'Đồ chơi', icon: '🎾', count: 95 },
  { name: 'Chăm sóc', icon: '🧴', count: 60 }
]

const features = [
  {
    icon: '🚚',
    title: 'Giao Hàng Nhanh',
    description: 'Giao hàng nội ô trong 2 giờ'
  },
  {
    icon: '✅',
    title: 'Chính Hãng 100%',
    description: 'Cam kết hàng chính hãng'
  },
  {
    icon: '💰',
    title: 'Giá Tốt Nhất',
    description: 'Hoàn tiền nếu tìm thấy rẻ hơn'
  },
  {
    icon: '🔄',
    title: 'Đổi Trả Dễ Dàng',
    description: 'Đổi trả trong 7 ngày'
  }
]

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

function Header({ onOpenAuth }) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <a href="/" className="flex items-center gap-2 group">
            <span className="text-3xl group-hover:scale-110 transition-transform">🐾</span>
            <span className={`text-xl lg:text-2xl font-bold transition-colors ${isScrolled ? 'text-orange-500' : 'text-orange-500'}`}>
              PawCare
            </span>
          </a>
          
          <nav className="hidden lg:flex items-center gap-8">
            {['Trang chủ', 'Sản phẩm', 'Khuyến mãi', 'Về chúng tôi', 'Liên hệ'].map((item) => (
              <a key={item} href="#" className={`font-medium hover:text-orange-500 transition-colors ${isScrolled ? 'text-gray-700' : 'text-gray-700'}`}>
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth?.('login')}
                className="px-4 py-2 rounded-full font-semibold text-gray-700 hover:bg-orange-50 transition-colors"
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth?.('register')}
                className="px-5 py-2 rounded-full font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-md shadow-orange-500/25 hover:shadow-lg hover:shadow-orange-500/35 hover:-translate-y-0.5 transition-all"
              >
                Đăng ký
              </button>
            </div>
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 hover:bg-orange-100 transition-colors">
              <span>🔍</span>
              <span className="text-gray-600 text-sm">Tìm kiếm...</span>
            </button>
            <button className="relative p-2 hover:bg-orange-50 rounded-full transition-colors">
              <span className="text-2xl">🛒</span>
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center">3</span>
            </button>
            <button 
              className="lg:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="text-2xl">{mobileMenuOpen ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t shadow-lg animate-fade-in">
          <nav className="flex flex-col p-4 gap-2">
            {['Trang chủ', 'Sản phẩm', 'Khuyến mãi', 'Về chúng tôi', 'Liên hệ'].map((item) => (
              <a key={item} href="#" className="px-4 py-3 rounded-lg hover:bg-orange-50 font-medium text-gray-700">
                {item}
              </a>
            ))}

            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenAuth?.('login')
                }}
                className="px-4 py-3 rounded-xl font-semibold text-gray-700 bg-gray-50 hover:bg-orange-50 transition-colors"
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenAuth?.('register')
                }}
                className="px-4 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 transition-all"
              >
                Đăng ký
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

function AuthModal({ type, onClose, onSwitch }) {
  const isRegister = type === 'register'

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => onClose?.()} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={isRegister ? 'Đăng ký' : 'Đăng nhập'}
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 animate-fade-in-up"
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h3 className="text-2xl font-extrabold text-gray-900">
              {isRegister ? 'Tạo tài khoản PawCare' : 'Chào mừng quay lại'}
            </h3>
            <p className="text-sm text-gray-500 mt-1">(Chỉ giao diện, chưa kết nối backend)</p>
          </div>
          <button
            type="button"
            onClick={() => onClose?.()}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Đóng"
          >
            <span className="text-xl">✕</span>
          </button>
        </div>

        <div className="flex items-center gap-2 p-1 bg-gray-50 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => onSwitch?.('login')}
            className={`flex-1 py-2.5 rounded-xl font-semibold transition-colors ${!isRegister ? 'bg-white shadow text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => onSwitch?.('register')}
            className={`flex-1 py-2.5 rounded-xl font-semibold transition-colors ${isRegister ? 'bg-white shadow text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Đăng ký
          </button>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          {isRegister && (
            <label className="block">
              <span className="text-sm font-semibold text-gray-700">Họ và tên</span>
              <input
                type="text"
                placeholder="Nguyễn Văn A"
                className="mt-2 w-full px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-orange-200 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-100"
              />
            </label>
          )}

          <label className="block">
            <span className="text-sm font-semibold text-gray-700">Email</span>
            <input
              type="email"
              placeholder="you@example.com"
              className="mt-2 w-full px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-orange-200 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-100"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-gray-700">Mật khẩu</span>
            <input
              type="password"
              placeholder="••••••••"
              className="mt-2 w-full px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-orange-200 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-100"
            />
          </label>

          {isRegister && (
            <label className="block">
              <span className="text-sm font-semibold text-gray-700">Nhập lại mật khẩu</span>
              <input
                type="password"
                placeholder="••••••••"
                className="mt-2 w-full px-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:border-orange-200 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-100"
              />
            </label>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-lg shadow-orange-500/25 hover:shadow-xl hover:shadow-orange-500/35 hover:-translate-y-0.5 transition-all"
          >
            {isRegister ? 'Đăng ký' : 'Đăng nhập'}
          </button>
        </form>

        <div className="mt-6 text-sm text-gray-600 text-center">
          {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
          <button
            type="button"
            onClick={() => onSwitch?.(isRegister ? 'login' : 'register')}
            className="font-semibold text-orange-600 hover:text-orange-700"
          >
            {isRegister ? 'Đăng nhập' : 'Đăng ký'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-orange-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 rounded-full text-orange-600 font-medium text-sm">
              <span className="animate-bounce">🎉</span>
              Giảm 30% cho đơn hàng đầu tiên
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
              Chăm Sóc
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500"> Thú Cưng </span>
              Của Bạn
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 max-w-xl mx-auto lg:mx-0">
              Đa dạng thức ăn chất lượng cao cho chó, mèo. Giao hàng nhanh nội ô thành phố chỉ trong 2 giờ.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button className="group px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-full shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 hover:-translate-y-1 transition-all duration-300">
                Mua Ngay
                <span className="inline-block ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </button>
              <button className="px-8 py-4 border-2 border-orange-500 text-orange-500 font-semibold rounded-full hover:bg-orange-500 hover:text-white transition-all duration-300">
                Xem Sản Phẩm
              </button>
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-8 pt-4">
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">10K+</div>
                <div className="text-sm text-gray-500">Khách hàng</div>
              </div>
              <div className="w-px h-12 bg-gray-300"></div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">500+</div>
                <div className="text-sm text-gray-500">Sản phẩm</div>
              </div>
              <div className="w-px h-12 bg-gray-300"></div>
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">4.9⭐</div>
                <div className="text-sm text-gray-500">Đánh giá</div>
              </div>
            </div>
          </div>

          <div className="relative animate-fade-in-up delay-300">
            <div className="relative z-10">
              <img 
                src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=600&fit=crop" 
                alt="Chó cưng đáng yêu"
                className="w-full max-w-lg mx-auto rounded-3xl shadow-2xl hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl animate-bounce-slow z-20">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🚚</span>
                <div>
                  <div className="font-semibold text-gray-900">Freeship</div>
                  <div className="text-sm text-gray-500">Đơn từ 300K</div>
                </div>
              </div>
            </div>
            <div className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl animate-bounce-slow delay-500 z-20">
              <div className="flex items-center gap-3">
                <span className="text-3xl">⚡</span>
                <div>
                  <div className="font-semibold text-gray-900">2 Giờ</div>
                  <div className="text-sm text-gray-500">Giao nội ô</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div 
              key={feature.title}
              className="group p-6 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <span className="text-4xl block mb-4 group-hover:scale-110 transition-transform">{feature.icon}</span>
              <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Categories() {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Danh Mục Sản Phẩm
          </h2>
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
              <span className="text-4xl block mb-3 group-hover:scale-125 transition-transform duration-300">{category.icon}</span>
              <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
              <p className="text-sm text-orange-500">{category.count} sản phẩm</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function Products() {
  return (
    <section className="py-20 bg-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              Sản Phẩm Nổi Bật
            </h2>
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
                  <button className="p-3 bg-white rounded-full hover:bg-orange-500 hover:text-white transition-colors">
                    🛒
                  </button>
                  <button className="p-3 bg-white rounded-full hover:bg-orange-500 hover:text-white transition-colors">
                    ❤️
                  </button>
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

function Testimonials() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Khách Hàng Nói Gì?
          </h2>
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
                  <span key={i} className="text-amber-400">⭐</span>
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

function CTA() {
  return (
    <section className="py-20 bg-gradient-to-r from-orange-500 to-amber-500 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/2 translate-y-1/2"></div>
      </div>
      
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
          Đăng Ký Nhận Ưu Đãi Độc Quyền
        </h2>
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

function Footer() {
  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">🐾</span>
              <span className="text-2xl font-bold">PawCare</span>
            </div>
            <p className="text-gray-400 mb-4">
              Cửa hàng thức ăn thú cưng uy tín với đa dạng sản phẩm chất lượng cao.
            </p>
            <div className="flex gap-4">
              {['📘', '📸', '🎵'].map((icon, i) => (
                <a key={i} href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-orange-500 transition-colors">
                  {icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Liên Kết</h4>
            <ul className="space-y-2 text-gray-400">
              {['Trang chủ', 'Sản phẩm', 'Khuyến mãi', 'Blog'].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-orange-500 transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Hỗ Trợ</h4>
            <ul className="space-y-2 text-gray-400">
              {['Hướng dẫn mua hàng', 'Chính sách đổi trả', 'Vận chuyển', 'FAQs'].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-orange-500 transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Liên Hệ</h4>
            <ul className="space-y-2 text-gray-400">
              <li className="flex items-center gap-2">
                <span>📍</span> 123 Nguyễn Văn A, Q.1, TP.HCM
              </li>
              <li className="flex items-center gap-2">
                <span>📞</span> 1900 xxxx xx
              </li>
              <li className="flex items-center gap-2">
                <span>✉️</span> support@pawcare.vn
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
          <p>© 2026 PawCare. Tất cả quyền được bảo lưu.</p>
        </div>
      </div>
    </footer>
  )
}

function App() {
  const [authModal, setAuthModal] = useState(null)

  return (
    <div className="font-['Inter',sans-serif]">
      <Header onOpenAuth={setAuthModal} />
      {authModal && (
        <AuthModal
          type={authModal}
          onClose={() => setAuthModal(null)}
          onSwitch={setAuthModal}
        />
      )}
      <main>
        <Hero />
        <Features />
        <Categories />
        <Products />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
    </div>
  )
}

export default App
