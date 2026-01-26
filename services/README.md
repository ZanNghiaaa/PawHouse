# PawCare Microservices

Quản lý và chạy tất cả microservices của PawCare.

## 🏗️ Kiến trúc

```
services/
├── auth-service/       Port 5001 - Authentication & User Management
├── product-service/    Port 5002 - Products, Categories & Reviews
└── post-service/       Port 5003 - Posts, Tags & Community
```

## 🚀 Quick Start

### 1. Cài đặt dependencies cho tất cả services

```bash
cd services
npm install
npm run install:all
```

### 2. Cấu hình môi trường

Mỗi service cần file `.env` riêng:

```bash
# Auth Service
cd auth-service
cp .env.example .env
# Chỉnh sửa .env

# Product Service
cd ../product-service
cp .env.example .env
# Chỉnh sửa .env

# Post Service
cd ../post-service
cp .env.example .env
# Chỉnh sửa .env
```

### 3. Chạy tất cả services cùng lúc

**Development mode (với nodemon):**
```bash
cd services
npm run dev
```

**Production mode:**
```bash
npm start
```

## 📋 Các lệnh có sẵn

### Chạy tất cả services
```bash
npm run dev          # Development mode (tất cả services)
npm start            # Production mode (tất cả services)
```

### Chạy từng service riêng lẻ
```bash
npm run dev:auth     # Chỉ chạy auth-service
npm run dev:product  # Chỉ chạy product-service
npm run dev:post     # Chỉ chạy post-service
```

### Cài đặt dependencies
```bash
npm run install:all     # Cài đặt cho tất cả services
npm run install:auth    # Chỉ auth-service
npm run install:product # Chỉ product-service
npm run install:post    # Chỉ post-service
```

## 🎨 Output với màu sắc

Khi chạy `npm run dev`, output sẽ có màu để dễ phân biệt:
- 🔵 **AUTH** (blue) - auth-service logs
- 🟢 **PRODUCT** (green) - product-service logs
- 🟡 **POST** (yellow) - post-service logs

## 🔌 Service Ports

| Service | Port | Description |
|---------|------|-------------|
| auth-service | 5001 | Authentication, User Management, JWT |
| product-service | 5002 | Products, Categories, Reviews |
| post-service | 5003 | Posts, Tags, Community |

## 🗄️ Databases

Mỗi service sử dụng database riêng:
- `pawcare_auth` - Auth Service
- `pawcare_product` - Product Service
- `pawcare_post` - Post Service

## 🔍 Health Checks

Sau khi chạy, kiểm tra health của từng service:

```bash
# Auth Service
curl http://localhost:5001/api/health

# Product Service
curl http://localhost:5002/api/health

# Post Service
curl http://localhost:5003/api/health
```

## 📊 Logs

Logs từ tất cả services sẽ hiển thị cùng lúc với prefix tương ứng:

```
[AUTH] [DB] Connected to MongoDB
[PRODUCT] POST-SERVICE running on port 5002
[POST] POST-SERVICE running on port 5003
```

## 🛠️ Troubleshooting

### Port đã được sử dụng
Nếu port bị chiếm:
```bash
# Windows
netstat -ano | findstr :5001
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5001 | xargs kill -9
```

### MongoDB connection error
- Đảm bảo MongoDB đang chạy
- Kiểm tra MONGO_URI trong các file .env
- Mặc định: `mongodb://localhost:27017`

### Services không start
- Kiểm tra dependencies đã cài đặt: `npm run install:all`
- Xác nhận file .env đã được tạo cho mỗi service
- Xem logs để biết lỗi cụ thể

## 🔄 Restart Services

Để restart tất cả services:
1. Dừng process hiện tại (Ctrl+C)
2. Chạy lại: `npm run dev`

Hoặc để restart từng service riêng, dùng nodemon (auto-restart khi code thay đổi).

## 📝 Development Workflow

1. **Start all services:**
   ```bash
   npm run dev
   ```

2. **Edit code** trong bất kỳ service nào
   - Nodemon sẽ tự động restart service đó

3. **Test API endpoints** với Postman hoặc curl

4. **View logs** trong terminal để debug

## 🎯 Production Deployment

Khi deploy production:

1. Build/prepare mỗi service:
   ```bash
   cd auth-service && npm install --production
   cd ../product-service && npm install --production
   cd ../post-service && npm install --production
   ```

2. Sử dụng process manager như PM2:
   ```bash
   pm2 start auth-service/src/index.js --name auth-service
   pm2 start product-service/src/index.js --name product-service
   pm2 start post-service/src/index.js --name post-service
   ```

3. Hoặc containerize với Docker:
   - Mỗi service có Dockerfile riêng
   - Sử dụng docker-compose để orchestrate

## 📚 Documentation

- [Auth Service Guide](auth-service/GUIDE.md)
- [Product Service Guide](product-service/PRODUCT-SERVICE-GUIDE.md)
- [Post Service Guide](post-service/POST-SERVICE-GUIDE.md)

## 🤝 Contributing

Khi thêm service mới:

1. Tạo folder service mới trong `services/`
2. Thêm scripts vào `package.json` này:
   ```json
   "dev:newservice": "cd new-service && npm run dev",
   "start:newservice": "cd new-service && npm start",
   "install:newservice": "cd new-service && npm install"
   ```
3. Cập nhật script `dev` và `start` để include service mới
4. Cập nhật README này

## 🎉 Happy Coding!

All services ready to go! 🚀
