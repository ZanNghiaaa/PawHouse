# 📋 KẾ HOẠCH CHI TIẾT CHỨC NĂNG ĐỔI MẬT KHẨU

## 🎯 MỤC TIÊU
Implement chức năng cho phép user đổi mật khẩu với đầy đủ validation và security.

---

## 🔍 PHÂN TÍCH YÊU CẦU

### User Flow:
1. User vào trang đổi mật khẩu
2. Nhập mật khẩu cũ
3. Nhập mật khẩu mới (2 lần)
4. Submit và nhận thông báo kết quả

### Validation Rules:
- ✅ Mật khẩu cũ phải đúng
- ✅ Mật khẩu mới phải khác mật khẩu cũ
- ✅ Mật khẩu mới ít nhất 6 ký tự
- ✅ Xác nhận mật khẩu phải khớp
- ✅ User phải đăng nhập

### Security:
- ✅ Hash password mới
- ✅ Validate token JWT
- ✅ Rate limiting (nếu cần)

---

## 🏗️ BACKEND IMPLEMENTATION

### 1. API Endpoint: `PUT /auth/change-password`

**Location:** `services/auth-service/src/controllers/auth.controller.js`

**Request Body:**
```json
{
  "oldPassword": "string",
  "newPassword": "string",
  "confirmPassword": "string"
}
```

**Response:**
```json
// Success
{
  "success": true,
  "message": "Đổi mật khẩu thành công"
}

// Error
{
  "error": "Mật khẩu cũ không đúng"
}
```

### 2. Controller Logic

**File:** `services/auth-service/src/controllers/auth.controller.js`

```javascript
// Thêm method changePassword
async changePassword(req, res) {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;
    const userId = req.user.userId; // Từ JWT middleware

    // Validation
    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ thông tin' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Mật khẩu xác nhận không khớp' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu mới phải ít nhất 6 ký tự' });
    }

    // Tìm user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy user' });
    }

    // Kiểm tra mật khẩu cũ
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isOldPasswordValid) {
      return res.status(400).json({ error: 'Mật khẩu cũ không đúng' });
    }

    // Kiểm tra mật khẩu mới khác cũ
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({ error: 'Mật khẩu mới phải khác mật khẩu cũ' });
    }

    // Hash mật khẩu mới
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Cập nhật mật khẩu
    user.password = hashedNewPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Đổi mật khẩu thành công'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
}
```

### 3. Route

**File:** `services/auth-service/src/routes/auth.js`

```javascript
// Thêm route
router.put('/change-password', authMiddleware, authController.changePassword);
```

### 4. Database Schema

**File:** `services/auth-service/src/models/User.js`

**Không cần thay đổi** - sử dụng schema hiện tại với field `password`

---

## 🎨 FRONTEND IMPLEMENTATION

### 1. API Service

**File:** `frontend/src/services/api.js`

```javascript
// Thêm vào authApi
export const authApi = {
  // ... existing methods
  changePassword: (data) => api.put('/auth/change-password', data),
};
```

### 2. Page Component: ChangePasswordPage

**File:** `frontend/src/pages/ChangePasswordPage.jsx`

```jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { authApi } from '../services/api';
import { STORAGE_KEYS } from '../utils/constants';
import Toast from '../components/layout/Toast';

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.oldPassword) {
      newErrors.oldPassword = 'Vui lòng nhập mật khẩu cũ';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'Vui lòng nhập mật khẩu mới';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = 'Mật khẩu mới phải ít nhất 6 ký tự';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Vui lòng xác nhận mật khẩu mới';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    try {
      await authApi.changePassword(formData);

      setToast({
        type: 'success',
        title: 'Thành công!',
        message: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.',
      });

      // Clear form
      setFormData({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      // Logout user after 2 seconds
      setTimeout(() => {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        navigate('/login');
      }, 2000);

    } catch (error) {
      setToast({
        type: 'error',
        title: 'Lỗi',
        message: error.message || 'Không thể đổi mật khẩu',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Đổi mật khẩu</h1>
            <p className="text-gray-600 mt-2">Nhập thông tin để đổi mật khẩu</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Old Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mật khẩu cũ
              </label>
              <input
                type="password"
                name="oldPassword"
                value={formData.oldPassword}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.oldPassword ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Nhập mật khẩu cũ"
              />
              {errors.oldPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.oldPassword}</p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mật khẩu mới
              </label>
              <input
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.newPassword ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Nhập mật khẩu mới"
              />
              {errors.newPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.newPassword}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Nhập lại mật khẩu mới"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white py-3 px-4 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Đang xử lý...' : 'Đổi mật khẩu'}
            </button>
          </form>

          {/* Back to Profile */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/profile')}
              className="text-orange-600 hover:text-orange-800 transition-colors"
            >
              ← Quay lại hồ sơ
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <Footer />
    </>
  );
}
```

### 3. Route Configuration

**File:** `frontend/src/App.jsx` hoặc router config

```jsx
// Thêm route
<Route path="/change-password" element={<ChangePasswordPage />} />
```

### 4. Navigation Link

**Thêm link vào profile page hoặc header menu:**
```jsx
<Link to="/change-password" className="...">
  Đổi mật khẩu
</Link>
```

---

## 🧪 TESTING PLAN

### Backend Tests:
1. ✅ Đổi mật khẩu thành công
2. ❌ Mật khẩu cũ sai
3. ❌ Mật khẩu mới trùng cũ
4. ❌ Mật khẩu mới < 6 ký tự
5. ❌ Xác nhận mật khẩu không khớp
6. ❌ User không tồn tại
7. ❌ Token không hợp lệ

### Frontend Tests:
1. ✅ Form validation
2. ✅ API call success
3. ✅ API call error handling
4. ✅ Redirect sau khi đổi thành công
5. ✅ Toast notifications

---

## 📋 IMPLEMENTATION STEPS

### Phase 1: Backend (2-3 hours)
1. [ ] Thêm method `changePassword` vào auth controller
2. [ ] Thêm route `PUT /auth/change-password`
3. [ ] Test API với Postman

### Phase 2: Frontend (2-3 hours)
1. [ ] Tạo `ChangePasswordPage` component
2. [ ] Thêm API method vào `api.js`
3. [ ] Thêm route vào router
4. [ ] Thêm navigation link

### Phase 3: Testing & Polish (1 hour)
1. [ ] Test end-to-end flow
2. [ ] Fix bugs và edge cases
3. [ ] UI/UX improvements

---

## 🔒 SECURITY CONSIDERATIONS

- ✅ Password hashing với bcrypt
- ✅ JWT token validation
- ✅ Rate limiting (có thể thêm sau)
- ✅ Password strength requirements
- ✅ Logout after password change
- ✅ CSRF protection (nếu cần)

---

## 📝 COMMIT PLAN

```bash
# Backend
git commit -m "feat(auth): add change password API endpoint (#XX)"

# Frontend
git commit -m "feat(auth): add change password page UI (#XX)"

# Final
git commit -m "feat(auth): implement complete change password feature (#XX)"
```

---

## 🎯 SUCCESS CRITERIA

- [ ] User có thể đổi mật khẩu thành công
- [ ] Validation đầy đủ và thông báo rõ ràng
- [ ] UI responsive và user-friendly
- [ ] Security best practices được áp dụng
- [ ] Code được review và merge thành công

---

**⏰ ESTIMATED TIME: 5-6 hours**

**Ready to implement? Let's start with backend first! 🚀**