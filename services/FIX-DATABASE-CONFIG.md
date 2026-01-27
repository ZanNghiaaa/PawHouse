# ✅ ĐÃ FIX LỖI CẤU HÌNH SERVICES

## 🔍 Vấn đề phát hiện

### 1. Database không đồng bộ
**Trước khi fix:**
- auth-service: `pawcare` ✅
- product-service: `pawcare` ✅  
- post-service: `pawcare_post` ❌ **SAI**
- backend: `pawcare` ✅

**Sau khi fix:**
- Tất cả services đều dùng: `pawcare` ✅

### 2. JWT Secret không khớp
**Trước khi fix:**
- auth-service: `pawhouse_jwt_secret_2026_change_in_production` ✅
- product-service: `pawhouse_jwt_secret_2026_change_in_production` ✅
- post-service: `pawhouse_dev_secret` ❌ **SAI**
- backend: `pawhouse_jwt_secret_2026_change_in_production` ✅

**Sau khi fix:**
- Tất cả services đều dùng: `pawhouse_jwt_secret_2026_change_in_production` ✅

### 3. Ports (đã đúng từ đầu)
- auth-service: `5001` ✅
- product-service: `5002` ✅
- post-service: `5003` ✅
- backend: `5000` ✅

---

## 🛠️ Các file đã sửa

### 1. post-service/.env
```diff
- MONGO_URI=mongodb://localhost:27017/pawcare_post
+ MONGO_URI=mongodb://localhost:27017/pawcare

- JWT_SECRET=pawhouse_dev_secret
+ JWT_SECRET=pawhouse_jwt_secret_2026_change_in_production
```

### 2. post-service/src/config/index.js
```diff
- mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/pawcare_post',
+ mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/pawcare',

- secret: process.env.JWT_SECRET || 'pawhouse_dev_secret',
+ secret: process.env.JWT_SECRET || 'pawhouse_jwt_secret_2026_change_in_production',
```

### 3. product-service/src/config/index.js
```diff
- mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/pawcare_product',
+ mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/pawcare',

- secret: process.env.JWT_SECRET || 'pawhouse_dev_secret',
+ secret: process.env.JWT_SECRET || 'pawhouse_jwt_secret_2026_change_in_production',
```

### 4. post-service/.env.example
```diff
- MONGO_URI=mongodb://localhost:27017/pawcare_post
+ MONGO_URI=mongodb://localhost:27017/pawcare

- JWT_SECRET=pawhouse_dev_secret
+ JWT_SECRET=pawhouse_jwt_secret_2026_change_in_production
```

### 5. product-service/.env.example
```diff
- MONGO_URI=mongodb://localhost:27017/pawcare_product
+ MONGO_URI=mongodb://localhost:27017/pawcare

- JWT_SECRET=pawhouse_dev_secret
+ JWT_SECRET=pawhouse_jwt_secret_2026_change_in_production
```

---

## ✅ Cấu hình hiện tại (đã đồng bộ)

### Auth Service (port 5001)
```env
MONGO_URI=mongodb://localhost:27017/pawcare
JWT_SECRET=pawhouse_jwt_secret_2026_change_in_production
```

### Product Service (port 5002)
```env
MONGO_URI=mongodb://localhost:27017/pawcare
JWT_SECRET=pawhouse_jwt_secret_2026_change_in_production
```

### Post Service (port 5003)
```env
MONGO_URI=mongodb://localhost:27017/pawcare
JWT_SECRET=pawhouse_jwt_secret_2026_change_in_production
```

### Backend (port 5000)
```env
MONGO_URI=mongodb://127.0.0.1:27017/pawcare
JWT_SECRET=pawhouse_jwt_secret_2026_change_in_production
```

---

## 🚀 Cách chạy lại

### 1. Restart tất cả services

Nếu đang chạy, dừng lại (Ctrl+C) và chạy lại:

```bash
cd services
npm run dev
```

### 2. Hoặc restart từng service

```bash
# Terminal 1
cd services/auth-service
npm run dev

# Terminal 2
cd services/product-service
npm run dev

# Terminal 3
cd services/post-service
npm run dev
```

---

## 🔍 Kiểm tra kết nối

### Health checks
```bash
curl http://localhost:5001/api/health
curl http://localhost:5002/api/health
curl http://localhost:5003/api/health
```

### Test database connection
```bash
curl http://localhost:5002/api/test
curl http://localhost:5003/api/test
```

### Test lấy dữ liệu

**Products:**
```bash
curl http://localhost:5002/api/products
```

**Posts:**
```bash
curl http://localhost:5003/api/posts/public
```

---

## 💡 Tại sao có vấn đề này?

### Nguyên nhân:
1. **Post-service** được tạo mới với template có database riêng (`pawcare_post`)
2. **JWT secret** không đồng bộ giữa các services
3. Khi auth-service tạo token với secret A, nhưng post/product-service verify với secret B → Lỗi!
4. Database khác nhau → Không có data chung

### Tác động:
- ❌ Token từ auth-service không được chấp nhận bởi post-service
- ❌ Data không đồng bộ giữa services
- ❌ User đăng nhập nhưng không thể tạo/xem posts

---

## ✨ Giờ đã OK!

Tất cả services giờ:
- ✅ Dùng chung database `pawcare`
- ✅ Dùng chung JWT secret
- ✅ Có thể share data
- ✅ Token authentication hoạt động đúng

---

## 📝 Lưu ý quan trọng

### Khi deploy production:
1. **Thay đổi JWT_SECRET** thành giá trị an toàn hơn
2. **MongoDB URI** sẽ khác (MongoDB Atlas, v.v.)
3. Đảm bảo **tất cả services dùng cùng secret và database**

### Best practices:
- ✅ Tất cả services trong cùng hệ thống nên dùng chung database (hoặc có cơ chế sync)
- ✅ JWT secret phải giống nhau để verify token
- ✅ Sử dụng environment variables cho flexibility
- ✅ Document rõ ràng các config requirements

---

**Giờ bạn có thể lấy dữ liệu từ product và post service! 🎉**
