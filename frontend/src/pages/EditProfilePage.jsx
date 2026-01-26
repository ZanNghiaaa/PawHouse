import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Header, Footer } from '../components/layout'
import { STORAGE_KEYS, ROUTES } from '../utils/constants'
<<<<<<< HEAD

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
=======
import { authApi } from '../services/api'
>>>>>>> master

export default function EditProfilePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    gender: '',
    dob: '',
    addressLine: '',
    ward: '',
    district: '',
    city: '',
    marketingEmail: true,
    pushNotification: true
  })

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN)
      if (!token) {
        navigate(ROUTES.LOGIN)
        return
      }

      try {
<<<<<<< HEAD
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        if (!res.ok) {
          if (res.status === 401) {
            localStorage.removeItem(STORAGE_KEYS.TOKEN)
            localStorage.removeItem(STORAGE_KEYS.USER)
            navigate(ROUTES.LOGIN)
            return
          }
          throw new Error('Không thể tải thông tin')
        }

        const data = await res.json()
=======
        const data = await authApi.me()
>>>>>>> master
        const user = data.user

        setForm({
          fullName: user.profile?.fullName || '',
          phone: user.phone || '',
          gender: user.profile?.gender || '',
          dob: user.profile?.dob ? user.profile.dob.split('T')[0] : '',
          addressLine: user.profile?.address?.addressLine || '',
          ward: user.profile?.address?.ward || '',
          district: user.profile?.address?.district || '',
          city: user.profile?.address?.city || '',
          marketingEmail: user.settings?.marketingEmail ?? true,
          pushNotification: user.settings?.pushNotification ?? true
        })
      } catch (err) {
<<<<<<< HEAD
=======
        if (err.status === 401) {
          localStorage.removeItem(STORAGE_KEYS.TOKEN)
          localStorage.removeItem(STORAGE_KEYS.USER)
          navigate(ROUTES.LOGIN)
          return
        }
>>>>>>> master
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [navigate])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    const token = localStorage.getItem(STORAGE_KEYS.TOKEN)
    if (!token) {
      navigate(ROUTES.LOGIN)
      return
    }

    try {
<<<<<<< HEAD
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: form.fullName,
          phone: form.phone || undefined,
          gender: form.gender || undefined,
          dob: form.dob || undefined,
          address: {
            addressLine: form.addressLine,
            ward: form.ward,
            district: form.district,
            city: form.city
          },
          settings: {
            marketingEmail: form.marketingEmail,
            pushNotification: form.pushNotification
          }
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Cập nhật thất bại')
      }

=======
      const data = await authApi.updateProfile({
        fullName: form.fullName,
        phone: form.phone || undefined,
        gender: form.gender || undefined,
        dob: form.dob || undefined,
        address: {
          addressLine: form.addressLine,
          ward: form.ward,
          district: form.district,
          city: form.city
        },
        settings: {
          marketingEmail: form.marketingEmail,
          pushNotification: form.pushNotification
        }
      })

>>>>>>> master
      const storedUser = localStorage.getItem(STORAGE_KEYS.USER)
      if (storedUser) {
        const user = JSON.parse(storedUser)
        user.fullName = data.user.profile.fullName
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
      }

      setSuccess('Cập nhật thông tin thành công!')
      setTimeout(() => navigate(ROUTES.PROFILE), 1500)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pt-24 pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-8">
            <Link
              to={ROUTES.PROFILE}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              ← Quay lại
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Chỉnh sửa thông tin</h1>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-600">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span>📋</span> Thông tin cá nhân
              </h3>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                    placeholder="Nhập họ và tên"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                    placeholder="0xxx xxx xxx"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giới tính
                  </label>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all bg-white"
                  >
                    <option value="">Chọn giới tính</option>
                    <option value="male">Nam</option>
                    <option value="female">Nữ</option>
                    <option value="other">Khác</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày sinh
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={form.dob}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span>📍</span> Địa chỉ
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Địa chỉ chi tiết
                  </label>
                  <input
                    type="text"
                    name="addressLine"
                    value={form.addressLine}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                    placeholder="Số nhà, tên đường..."
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phường/Xã
                    </label>
                    <input
                      type="text"
                      name="ward"
                      value={form.ward}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                      placeholder="Phường/Xã"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quận/Huyện
                    </label>
                    <input
                      type="text"
                      name="district"
                      value={form.district}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                      placeholder="Quận/Huyện"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tỉnh/Thành phố
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                      placeholder="Tỉnh/Thành phố"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span>⚙️</span> Cài đặt thông báo
              </h3>

              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    name="marketingEmail"
                    checked={form.marketingEmail}
                    onChange={handleChange}
                    className="w-5 h-5 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900">Email marketing</p>
                    <p className="text-sm text-gray-500">Nhận thông tin khuyến mãi qua email</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    name="pushNotification"
                    checked={form.pushNotification}
                    onChange={handleChange}
                    className="w-5 h-5 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900">Push notification</p>
                    <p className="text-sm text-gray-500">Nhận thông báo đẩy từ ứng dụng</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Link
                to={ROUTES.PROFILE}
                className="flex-1 px-6 py-3 text-center font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Hủy
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-6 py-3 font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl hover:shadow-lg hover:shadow-orange-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
