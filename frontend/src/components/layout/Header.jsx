import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { STORAGE_KEYS, ROUTES } from '../../utils/constants'

export default function Header() {
  const navigate = useNavigate()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER)
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        // Add isAdmin flag for easier checking
        userData.isAdmin = userData.roles?.includes('admin')
        setUser(userData)
      } catch {
        setUser(null)
      }
    }
  }, [])

  const handleLogout = async () => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN)
    if (token) {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        })
      } catch {
        // Ignore error, still logout locally
      }
    }
    localStorage.removeItem(STORAGE_KEYS.TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER)
    setUser(null)
    setDropdownOpen(false)
    navigate(ROUTES.HOME)
  }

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
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-orange-50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                      <span className="text-orange-600 font-semibold">
                        {user.fullName?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <span className="font-medium text-gray-700 max-w-[120px] truncate">
                      {user.fullName || user.email}
                    </span>
                    <span className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}>▼</span>
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border py-2 z-50">
                      <Link
                        to={ROUTES.PROFILE}
                        onClick={() => setDropdownOpen(false)}
                        className="block px-4 py-2 text-gray-700 hover:bg-orange-50 transition-colors"
                      >
                        👤 Tài khoản
                      </Link>
                      {user.isAdmin && (
                        <Link
                          to={ROUTES.ADMIN}
                          onClick={() => setDropdownOpen(false)}
                          className="block px-4 py-2 text-gray-700 hover:bg-orange-50 transition-colors"
                        >
                          ⚙️ Quản trị
                        </Link>
                      )}
                      <hr className="my-2" />
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        🚪 Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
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
                </>
              )}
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

            {user ? (
              <div className="mt-2 space-y-2">
                <Link
                  to={ROUTES.PROFILE}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-3 rounded-xl font-semibold text-gray-700 bg-gray-50 hover:bg-orange-50 transition-colors"
                >
                  👤 Tài khoản của tôi
                </Link>
                <button
                  onClick={() => { handleLogout(); setMobileMenuOpen(false) }}
                  className="w-full text-center px-4 py-3 rounded-xl font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                >
                  🚪 Đăng xuất
                </button>
              </div>
            ) : (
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
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
