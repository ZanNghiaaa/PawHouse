# Cart Service - Hướng Dẫn Triển Khai

## ✅ Trạng Thái: HOÀN THÀNH

Cart-service đã được tạo thành công theo mô hình microservice và sẵn sàng chạy trên port **5003**.

## 📦 Cấu Trúc Service

```
cart-service/
├── src/
│   ├── config/                # Cấu hình (DB, JWT, Service URLs)
│   │   └── index.js
│   ├── models/                # Mongoose models
│   │   ├── Cart.js            # Model giỏ hàng
│   │   ├── CartItem.js        # Model chi tiết item trong giỏ
│   │   └── index.js
│   ├── controllers/           # Business logic handlers
│   │   └── cart.controller.js
│   ├── routes/                # Express routes
│   │   └── cart.routes.js
│   ├── middlewares/           # Auth, validation, error handling
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── index.js
│   ├── services/              # Core business logic layer
│   │   ├── cart.services.js
│   │   └── index.js
│   └── index.js               # Entry point
├── .env                       # Environment variables (local)
├── .env.example               # Environment template
├── package.json
└── README.md
```

## 🎯 Features Implemented

### Cart Management
- ✅ Add product to cart (with stock validation)
- ✅ Get user's cart (with auto-sync capability)
- ✅ Get cart with product details (call to product-service)
- ✅ Update cart item quantity
- ✅ Remove product from cart
- ✅ Clear entire cart
- ✅ Max 5 different products per cart

### Validation
- ✅ Input validation (express-validator)
- ✅ MongoDB ID validation
- ✅ Quantity validation
- ✅ Stock availability check
- ✅ Cart item limit enforcement

### Integration
- ✅ JWT authentication (from auth-service)
- ✅ Product service integration (variation & stock info)
- ✅ Error handling middleware
- ✅ CORS support

### Data Persistence
- ✅ Cart model with fields: user_id, items, prices, status
- ✅ CartItem model with: cart_id, variation_id, quantity
- ✅ MongoDB indexes for fast queries
- ✅ Timestamps on all records

## 🚀 Cách Chạy

### 1. Cài đặt dependencies
```bash
cd services/cart-service
npm install
```

### 2. Cấu hình .env
```bash
# Copy template
cp .env.example .env

# Edit .env nếu cần thay đổi port hoặc URLs
```

### 3. Chạy service
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Bạn sẽ thấy output:
```
========================================
  CART-SERVICE running on port 5003
========================================
  Database: mongodb://localhost:27017/pawcare_cart
  ...
```

## 🔗 Integration với Backend Chính

### Thay thế Cart Controller trong Backend
Thay vì sử dụng `backend/controllers/cart.controller.js`, frontend sẽ gọi trực tiếp đến cart-service:

```javascript
// Thay vì gọi backend port 5000
// GET http://localhost:5000/api/cart

// Gọi cart-service port 5003
// GET http://localhost:5003/api/cart
```

### API Gateway (Optional)
Nếu bạn muốn kết hợp các service, có thể tạo API Gateway:
```
Frontend
   ↓
API Gateway (port 5000)
   ├─→ auth-service (port 5001)
   ├─→ product-service (port 5002)
   └─→ cart-service (port 5003)
```

## 📋 API Endpoints

### POST /api/cart
**Thêm sản phẩm vào giỏ hàng**

```bash
curl -X POST http://localhost:5003/api/cart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "variationId": "507f1f77bcf86cd799439011",
    "quantity": 2
  }'
```

**Response (Success - 201):**
```json
{
  "message": "Added to cart successfully",
  "cart": {
    "_id": "507f191e810c19729de860ea",
    "user_id": "507f1f77bcf86cd799439013",
    "items": [
      {
        "_id": "507f191e810c19729de860eb",
        "variation_id": "507f1f77bcf86cd799439011",
        "quantity": 2,
        "added_at": "2024-01-26T10:30:00Z"
      }
    ],
    "original_price": 0,
    "promotion_amount": 0,
    "total_price": 0
  }
}
```

**Response (Error):**
```json
{
  "error": "Not enough stock. Only 3 available"
}
```

---

### GET /api/cart
**Lấy giỏ hàng của user hiện tại**

```bash
curl -X GET http://localhost:5003/api/cart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "cart": {
    "_id": "507f191e810c19729de860ea",
    "user_id": "507f1f77bcf86cd799439013",
    "items": [
      {
        "_id": "507f191e810c19729de860eb",
        "variation_id": "507f1f77bcf86cd799439011",
        "quantity": 2
      }
    ]
  }
}
```

---

### GET /api/cart/details
**Lấy giỏ hàng với chi tiết sản phẩm từ product-service**

```bash
curl -X GET http://localhost:5003/api/cart/details \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "cart": {
    "_id": "507f191e810c19729de860ea",
    "items": [
      {
        "_id": "507f191e810c19729de860eb",
        "variation_id": "507f1f77bcf86cd799439011",
        "quantity": 2,
        "variationDetails": {
          "_id": "507f1f77bcf86cd799439011",
          "sku": "DOG-FOOD-001",
          "price": 150000,
          "stock": 10,
          "status": "active"
        }
      }
    ]
  }
}
```

---

### PUT /api/cart/:itemId
**Cập nhật quantity của cartItem**

```bash
curl -X PUT http://localhost:5003/api/cart/507f191e810c19729de860eb \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "quantity": 5 }'
```

**Response:**
```json
{
  "message": "Cart item updated successfully",
  "cart": { ... }
}
```

---

### DELETE /api/cart/item/:variationId
**Xóa sản phẩm khỏi giỏ hàng**

```bash
curl -X DELETE http://localhost:5003/api/cart/item/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "message": "Item removed from cart",
  "cart": { ... }
}
```

---

### DELETE /api/cart
**Xóa toàn bộ giỏ hàng**

```bash
curl -X DELETE http://localhost:5003/api/cart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "message": "Cart cleared successfully",
  "cart": {
    "_id": "507f191e810c19729de860ea",
    "items": [],
    "original_price": 0,
    "promotion_amount": 0,
    "total_price": 0
  }
}
```

---

### GET /api/health
**Health check endpoint**

```bash
curl -X GET http://localhost:5003/api/health
```

**Response:**
```json
{
  "status": "ok",
  "service": "cart-service",
  "timestamp": "2024-01-26T10:30:00.000Z"
}
```

## 🔐 Authentication

Tất cả endpoints (ngoại trừ `/api/health`) yêu cầu JWT token:

```javascript
// Header format
Authorization: Bearer <JWT_TOKEN>

// Token được lấy từ:
// 1. /api/auth/login (auth-service)
// 2. /api/auth/register (auth-service)
```

### Token Structure
```javascript
{
  "userId": "507f1f77bcf86cd799439013",
  "email": "user@example.com",
  "roles": ["customer"],
  "tokenVersion": 1
}
```

## ⚠️ Error Handling

### Status Codes
| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate) |
| 500 | Server Error |

### Common Errors

```json
{
  "error": "Missing or invalid authorization header"
}
```

```json
{
  "error": "Token is invalid or expired"
}
```

```json
{
  "error": "Cart is full. Maximum 5 different products allowed"
}
```

```json
{
  "error": "Variation not found or product-service is unavailable"
}
```

## 🧪 Testing

### Unit Test Examples

```javascript
// Test addToCart
const response = await request(app)
  .post('/api/cart')
  .set('Authorization', `Bearer ${token}`)
  .send({
    variationId: '507f1f77bcf86cd799439011',
    quantity: 2
  });

expect(response.status).toBe(201);
expect(response.body.cart.items).toHaveLength(1);
```

## 🔄 Database Schema

### Cart Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (unique),
  items: [ObjectId],           // References to CartItem
  original_price: Number,      // Tổng giá gốc
  promotion_amount: Number,    // Tổng chiết khấu
  total_price: Number,         // Giá sau chiết khấu
  status: String,              // 'active', 'abandoned', 'checked_out'
  created_at: Date,
  updated_at: Date
}
```

### CartItem Collection
```javascript
{
  _id: ObjectId,
  cart_id: ObjectId,           // Reference to Cart
  variation_id: ObjectId,      // Reference to ProductVariation
  quantity: Number,            // Min: 1
  added_at: Date,
  created_at: Date,
  updated_at: Date
}
```

## 🚨 Lỗi Thường Gặp & Giải Pháp

| Lỗi | Nguyên Nhân | Giải Pháp |
|-----|-----------|---------|
| "MongoDB connection failed" | MongoDB không chạy | Chạy `mongod` hoặc Docker |
| "Cannot find module 'mongoose'" | Dependencies chưa cài | Chạy `npm install` |
| "Token không hợp lệ" | JWT secret mismatch | Đảm bảo JWT_SECRET giống nhau |
| "Variation not found" | product-service offline | Chạy product-service |
| "Cart is full" | Max 5 items | Design: giới hạn này có ý định |
| "Not enough stock" | Stock không đủ | Kiểm tra stock từ product-service |

## 📝 Notes

1. **Cart Limit**: Mỗi user chỉ được thêm tối đa **5 sản phẩm khác nhau**. Nếu muốn thay đổi, edit `cart.services.js` line ~30

2. **Service Communication**: Cart-service gọi product-service để validate variation. Đảm bảo product-service URL chính xác

3. **Timestamps**: Tất cả records đều có `created_at` và `updated_at`

4. **Soft Delete**: CartItem bị xóa vĩnh viễn (không soft delete)

5. **Stock Validation**: Mỗi lần thêm/sửa quantity đều check stock từ product-service

6. **Auto-Sync**: Nếu Cart.items array rỗng nhưng CartItems tồn tại, service sẽ tự động sync

## 🔗 Microservices Architecture

```
┌─────────────────────────────────────────────────┐
│         Frontend (React - port 3000)            │
└────────────────────┬────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ↓            ↓            ↓
   ┌─────────┐  ┌──────────┐  ┌────────────┐
   │ Auth    │  │ Product  │  │ Cart       │
   │ Service │  │ Service  │  │ Service    │
   │ :5001   │  │ :5002    │  │ :5003      │
   └────┬────┘  └──────────┘  └────────────┘
        │
        └──────── All use same MongoDB & JWT
```

## ✨ Tương Lai

Có thể mở rộng với:
- Order Service (xử lý checkout)
- Payment Service (xử lý thanh toán)
- Notification Service (gửi thông báo)
- Analytics Service (phân tích dữ liệu)
