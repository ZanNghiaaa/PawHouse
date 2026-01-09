import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-3xl group-hover:scale-110 transition-transform">🐾</span>
            <span
              className={`text-xl lg:text-2xl font-bold transition-colors ${
                isScrolled ? 'text-orange-500' : 'text-orange-500'
              }`}
            >
              PawHouse
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {['Trang chủ', 'Sản phẩm', 'Khuyến mãi', 'Về chúng tôi', 'Liên hệ'].map((item) => (
              <a
                key={item}
                href="#"
                className={`font-medium hover:text-orange-500 transition-colors ${
                  isScrolled ? 'text-gray-700' : 'text-gray-700'
                }`}
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-full font-semibold text-gray-700 hover:bg-orange-50 transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="px-5 py-2 rounded-full font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-md shadow-orange-500/25 hover:shadow-lg hover:shadow-orange-500/35 hover:-translate-y-0.5 transition-all"
              >
                Đăng ký
              </Link>
            </div>
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 hover:bg-orange-100 transition-colors">
              <span>🔍</span>
              <span className="text-gray-600 text-sm">Tìm kiếm...</span>
            </button>
            <button className="relative p-2 hover:bg-orange-50 rounded-full transition-colors">
              <span className="text-2xl">🛒</span>
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </button>
            <button className="lg:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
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
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-3 rounded-xl font-semibold text-gray-700 bg-gray-50 hover:bg-orange-50 transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 transition-all"
              >
                Đăng ký
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
