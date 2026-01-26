# 🚀 QUICK START - Chạy tất cả services

## Cách đơn giản nhất

```bash
cd services
npm run dev
```

Xong! Tất cả 3 services sẽ chạy cùng lúc:
- 🔵 AUTH-SERVICE (port 5001)
- 🟢 PRODUCT-SERVICE (port 5002)
- 🟡 POST-SERVICE (port 5003)

---

## Lần đầu tiên setup

### 1. Cài đặt dependencies
```bash
cd services
npm install              # Cài concurrently
npm run install:all      # Cài dependencies cho tất cả services
```

### 2. Tạo file .env cho mỗi service
```bash
# Auth Service
cd auth-service
cp .env.example .env

# Product Service
cd ../product-service
cp .env.example .env

# Post Service
cd ../post-service
cp .env.example .env
```

### 3. Chỉnh sửa các file .env với thông tin thực tế
- MongoDB URI
- JWT Secret
- Cloudinary credentials (nếu có)

### 4. Chạy tất cả services
```bash
cd ..  # Quay về services/
npm run dev
```

---

## Các lệnh hữu ích

### Chạy tất cả
```bash
npm run dev          # Development mode (auto-restart)
npm start            # Production mode
```

### Chạy từng service
```bash
npm run dev:auth     # Chỉ auth-service
npm run dev:product  # Chỉ product-service
npm run dev:post     # Chỉ post-service
```

### Cài đặt/Cập nhật
```bash
npm run install:all     # Cài đặt cho tất cả
npm run install:auth    # Chỉ auth-service
npm run install:product # Chỉ product-service
npm run install:post    # Chỉ post-service
```

---

## Kiểm tra services đang chạy

```bash
# Health checks
curl http://localhost:5001/api/health  # Auth
curl http://localhost:5002/api/health  # Product
curl http://localhost:5003/api/health  # Post
```

Hoặc mở trình duyệt:
- http://localhost:5001/api/health
- http://localhost:5002/api/health
- http://localhost:5003/api/health

---

## Logs

Khi chạy `npm run dev`, bạn sẽ thấy logs từ tất cả services:

```
[AUTH]    [DB] Connected to MongoDB
[AUTH]    AUTH-SERVICE running on port 5001
[PRODUCT] [DB] Connected to MongoDB
[PRODUCT] PRODUCT-SERVICE running on port 5002
[POST]    [DB] Connected to MongoDB
[POST]    POST-SERVICE running on port 5003
```

Mỗi service có màu riêng để dễ phân biệt!

---

## Dừng services

Nhấn `Ctrl + C` trong terminal để dừng tất cả services.

---

## Troubleshooting

### "Port already in use"
```bash
# Windows - Kill process đang dùng port
netstat -ano | findstr :5001
taskkill /PID <số_PID> /F

# Hoặc thay đổi PORT trong file .env của service
```

### "MongoDB connection error"
- Đảm bảo MongoDB đang chạy
- Kiểm tra MONGO_URI trong .env files
- Mặc định: mongodb://localhost:27017

### "Cannot find module"
```bash
# Cài lại dependencies
npm run install:all
```

---

## 🎉 That's it!

Giờ bạn có thể phát triển tất cả services cùng lúc với một lệnh duy nhất!

```bash
cd services
npm run dev
```

Happy coding! 🚀
