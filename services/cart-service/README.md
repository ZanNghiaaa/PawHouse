# Cart Service

Microservice quản lý giỏ hàng cho PawCare.

## Features

- Quản lý giỏ hàng (Cart) - CRUD
- Quản lý chi tiết item trong giỏ (CartItem) 
- Thêm/cập nhật/xóa sản phẩm khỏi giỏ
- Tính toán tổng giá, chiết khấu
- Kiểm tra stock từ product-service
- JWT authentication với auth-service
- Validation dữ liệu đầu vào
- Error handling middleware

## Endpoints

### Cart Operations
- `POST /api/cart` - Thêm sản phẩm vào giỏ hàng
- `GET /api/cart` - Lấy giỏ hàng của user
- `GET /api/cart/details` - Lấy giỏ hàng với chi tiết sản phẩm
- `PUT /api/cart/:itemId` - Cập nhật quantity của item
- `DELETE /api/cart/item/:variationId` - Xóa sản phẩm khỏi giỏ
- `DELETE /api/cart` - Xóa toàn bộ giỏ hàng

### Health Check
- `GET /api/health` - Kiểm tra trạng thái service

## Cấu Trúc

```
cart-service/
├── src/
│   ├── config/           # Cấu hình (DB, JWT, Service URLs)
│   │   └── index.js
│   ├── models/           # Mongoose models
│   │   ├── Cart.js
│   │   ├── CartItem.js
│   │   └── index.js
│   ├── controllers/      # Business logic handlers
│   │   └── cart.controller.js
│   ├── routes/           # Express routes
│   │   └── cart.routes.js
│   ├── middlewares/      # Auth, error handling
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── index.js
│   ├── services/         # Core business logic
│   │   ├── cart.services.js
│   │   └── index.js
│   └── index.js          # Entry point
├── .env                  # Environment variables
├── .env.example
├── package.json
└── README.md
```

## Setup

### 1. Cài đặt dependencies
```bash
cd services/cart-service
npm install
```

### 2. Cấu hình .env
```env
PORT=5003
MONGO_URI=mongodb://localhost:27017/pawcare_cart
JWT_SECRET=pawhouse_dev_secret

PRODUCT_SERVICE_URL=http://localhost:5002
AUTH_SERVICE_URL=http://localhost:5001
```

### 3. Chạy service
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Examples

### Thêm sản phẩm vào giỏ
```bash
curl -X POST http://localhost:5003/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "variationId": "507f1f77bcf86cd799439011",
    "quantity": 2
  }'
```

### Lấy giỏ hàng
```bash
curl -X GET http://localhost:5003/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Cập nhật quantity
```bash
curl -X PUT http://localhost:5003/api/cart/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "quantity": 5 }'
```

### Xóa sản phẩm
```bash
curl -X DELETE http://localhost:5003/api/cart/item/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Xóa toàn bộ giỏ
```bash
curl -X DELETE http://localhost:5003/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Business Logic

### addToCart
1. Validate input
2. Kiểm tra giới hạn item trong cart (max 5)
3. Gọi product-service để validate variation (active, stock)
4. Tạo hoặc lấy cart của user
5. Thêm hoặc update cartItem
6. Trả về populated cart

### getCartsByUser
- Lấy cart của user
- Auto-sync nếu items array rỗng nhưng CartItems tồn tại

### editCartItemQuantity
1. Validate input
2. Tìm cartItem
3. Kiểm tra stock từ product-service
4. Xóa item nếu quantity <= 0
5. Update quantity nếu > 0

### removeItem
- Xóa CartItem từ DB
- Xóa reference từ Cart.items array

### clearAllCart
- Xóa tất cả CartItems
- Reset lại giá và items array

## Lỗi Thường Gặp

| Lỗi | Giải Pháp |
|-----|---------|
| "Token không hợp lệ" | Kiểm tra JWT token, đảm bảo header format: `Authorization: Bearer TOKEN` |
| "Variation not found" | Đảm bảo variation ID hợp lệ và product-service đang chạy |
| "Not enough stock" | Kiểm tra stock từ product-service |
| "Cart is full" | User chỉ được thêm max 5 sản phẩm khác nhau |
| MongoDB connection error | Kiểm tra MONGO_URI, đảm bảo MongoDB đang chạy |

## Environment Variables

| Variable | Default | Mô tả |
|----------|---------|------|
| PORT | 5003 | Server port |
| MONGO_URI | mongodb://localhost:27017/pawcare_cart | MongoDB connection |
| JWT_SECRET | pawhouse_dev_secret | JWT signing key |
| PRODUCT_SERVICE_URL | http://localhost:5002 | Product service URL |
| AUTH_SERVICE_URL | http://localhost:5001 | Auth service URL |
