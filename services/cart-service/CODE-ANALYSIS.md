# Cart Service - Phân Tích Code & Logic

## 📊 Tổng Quan Kiến Trúc

Cart-service được xây dựng theo **Microservice Architecture** với 3 layer chính:
1. **Routes** - HTTP API endpoints
2. **Controllers** - Request handlers
3. **Services** - Business logic
4. **Models** - Data persistence

```
HTTP Request
    ↓
Routes (validation)
    ↓
Controllers (request handling)
    ↓
Services (business logic)
    ↓
Models (MongoDB)
    ↓
Response
```

## 🔍 Chi Tiết Luồng Xử Lý

### 1. Add To Cart Flow

```
POST /api/cart
{
  "variationId": "...",
  "quantity": 2
}
    ↓
[auth.middleware.js]
- Verify JWT token
- Extract userId
    ↓
[cart.controller.addToCart()]
- Validate input (variationId, quantity)
- Call cartServices.addToCart(userId, variationId, quantity)
    ↓
[cart.services.addToCart()]
1. Validate input (userId, variationId, quantity)
   
2. Check cart item limit (max 5)
   - Get existing cart by user_id
   - Count items: if >= 5 → throw error
   
3. Call product-service
   - GET /api/products/variations/:variationId
   - Verify: status === 'active' && !isDeleted
   - Check: variation.stock >= quantity
   
4. Create or get cart
   - findOne({ user_id })
   - If not exists → create new
   
5. Check if cartItem already exists
   - findOne({ cart_id, variation_id })
   
   If exists:
   - Check: stock >= (current_qty + new_qty)
   - Update: cartItem.quantity += quantity
   - Save
   
   If not exists:
   - Create new CartItem
   - Add to Cart.items array
   - Save
   
6. Return populated cart
    ↓
[Response]
{
  "message": "Added to cart successfully",
  "cart": { ... }
}
```

### 2. Stock Validation Logic

```javascript
// Lấy variation từ product-service
const response = await axios.get(
  `${config.productService.url}/api/products/variations/${variationId}`,
  { headers: { 'Authorization': `Bearer ${config.jwt.secret}` } }
);
const variation = response.data.variation;

// Kiểm tra status
if (variation.status !== 'active' || variation.isDeleted) {
  throw new Error('Variation is not available');
}

// Kiểm tra stock
if (variation.stock < quantity) {
  throw new Error(`Not enough stock. Only ${variation.stock} available`);
}
```

### 3. Update Quantity Flow

```
PUT /api/cart/:itemId
{
  "quantity": 5
}
    ↓
[Validation]
- itemId là valid MongoDB ObjectId
- quantity là integer >= 0
    ↓
[Logic]
1. Get cart by user_id
2. Get cartItem by _id
3. Get variation from product-service
4. If quantity <= 0:
   - Delete CartItem
   - Remove từ Cart.items array
   - Save Cart
5. Else (quantity > 0):
   - Check stock >= quantity
   - cartItem.quantity = quantity
   - Save
    ↓
[Response]
Return updated cart
```

### 4. Sync Cart Items Logic

Nếu cart.items array rỗng nhưng CartItems tồn tại trong DB:

```javascript
if (cart && (!cart.items || cart.items.length === 0)) {
  const existingItems = await CartItem.find({ cart_id: cart._id });
  if (existingItems.length > 0) {
    cart.items = existingItems.map(item => item._id);
    await cart.save();
    // Re-populate after syncing
  }
}
```

## 🔐 Authentication Flow

Mọi request (trừ `/api/health`) đều đi qua `authenticate` middleware:

```javascript
// Header: Authorization: Bearer <JWT_TOKEN>
const token = authHeader.split(' ')[1];
const payload = jwt.verify(token, config.jwt.secret);

req.user = {
  userId: payload.userId,
  email: payload.email,
  roles: payload.roles || ['customer']
};
```

## ✅ Validation Rules

### Input Validation
- `variationId`: Required, valid MongoDB ObjectId
- `quantity`: Required, integer >= 1
- `itemId`: Required, valid MongoDB ObjectId

### Stock Validation
- Check với product-service
- Đảm bảo variation.stock >= required_quantity

### Cart Limit
- Max 5 different products per cart
- Nếu thêm product thứ 6 → error

## 📝 Model Relationships

```
User (MongoDB)
   |
   ├─ user_id (unique)
   |
Cart (MongoDB)
   ├─ user_id (unique index)
   ├─ items: [CartItem._id]  ← Array of references
   ├─ original_price
   ├─ promotion_amount
   └─ total_price

CartItem (MongoDB)
   ├─ cart_id (index)
   ├─ variation_id (index)
   └─ quantity

ProductVariation (product-service)
   └─ stock, price, status, etc.
```

## 🛡️ Error Handling

### Middleware Error Handler
```javascript
function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') → 400
  if (err.name === 'CastError') → 400
  if (err.code === 11000) → 409 (duplicate)
  Default → 500
}
```

### Service Error Handling
```javascript
try {
  // Business logic
} catch (error) {
  throw new Error(`Operation failed: ${error.message}`);
}
```

### Controller Error Handling
```javascript
try {
  // Call service
} catch (error) {
  res.status(400).json({ error: error.message });
}
```

## 🔄 Data Flow Diagram

```
┌──────────────────────────────────────────┐
│       Frontend (React)                   │
└──────────────────┬───────────────────────┘
                   │
                   │ HTTP
                   ↓
┌──────────────────────────────────────────┐
│   Cart Service (Express - port 5003)    │
├──────────────────────────────────────────┤
│  Routes (cart.routes.js)                 │
│    ├─ POST /api/cart                     │
│    ├─ GET /api/cart                      │
│    ├─ PUT /api/cart/:itemId              │
│    └─ DELETE /api/cart                   │
├──────────────────────────────────────────┤
│  Controllers (cart.controller.js)        │
│    └─ HTTP request/response handling     │
├──────────────────────────────────────────┤
│  Services (cart.services.js)             │
│    └─ Business logic & validation        │
├──────────────────────────────────────────┤
│  Middlewares                             │
│    ├─ auth.middleware.js (JWT verify)    │
│    └─ error.middleware.js (catch errors) │
└────────────┬────────────────┬────────────┘
             │                │
             ↓                ↓
      ┌────────────┐   ┌───────────────┐
      │ MongoDB    │   │ Product       │
      │ (Cart,     │   │ Service       │
      │ CartItem)  │   │ (variation    │
      │            │   │  validation)  │
      └────────────┘   └───────────────┘
```

## 🎯 Business Rules Implemented

| Rule | Implementation | File |
|------|-----------------|------|
| Max 5 items per cart | Check length before add | cart.services.js:25 |
| Quantity >= 1 | Validate in routes & services | cart.routes.js:20 |
| Stock validation | Call product-service | cart.services.js:52 |
| Auto-sync cart items | Check on get cart | cart.services.js:100 |
| Remove if qty = 0 | Check in update | cart.services.js:145 |
| Unique cart per user | user_id has unique index | Cart.js:12 |
| JWT authentication | All routes except /health | cart.routes.js:41 |

## 📊 Database Indexes

### Cart Collection
```javascript
// user_id is unique (primary key)
cartSchema.index({ user_id: 1 });  // Query speed
cartSchema.index({ status: 1 });   // Filter by status
```

### CartItem Collection
```javascript
// Compound index
cartItemSchema.index({ cart_id: 1, variation_id: 1 });
```

## 🔗 Service Integration Points

### Product Service Integration
```javascript
// Endpoint: GET /api/products/variations/:variationId
// Used in: addToCart, editCartItemQuantity, getCartWithDetails
axios.get(`${config.productService.url}/api/products/variations/${variationId}`)
```

### Auth Service Integration
```javascript
// Token verification happens in auth.middleware.js
// JWT_SECRET must match between services
jwt.verify(token, config.jwt.secret)
```

## ⚙️ Configuration Management

```javascript
// config/index.js
module.exports = {
  port: process.env.PORT || 5003,
  mongoUri: process.env.MONGO_URI || 'mongodb://...',
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES || '7d'
  },
  productService: {
    url: process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002'
  }
};
```

## 🚀 Performance Considerations

1. **Indexes**: CartItem có compound index `{ cart_id, variation_id }`
2. **Population**: Cart populate items khi cần
3. **Sync Auto-healing**: Auto-sync giữa Cart.items array và CartItem docs
4. **Error Boundaries**: Try-catch ở service layer
5. **Validation Early**: Validate input ở routes level

## 🧪 Testing Scenarios

```javascript
// Test 1: Add to cart successfully
POST /api/cart { variationId: '...', quantity: 2 }
→ 201 { cart: { items: [{ quantity: 2 }] } }

// Test 2: Not enough stock
POST /api/cart { variationId: '...', quantity: 1000 }
→ 400 { error: "Not enough stock..." }

// Test 3: Cart is full
POST /api/cart (6 items)
→ 400 { error: "Cart is full..." }

// Test 4: Invalid token
GET /api/cart (no auth header)
→ 401 { error: "Missing or invalid authorization header" }

// Test 5: Update quantity to 0
PUT /api/cart/:itemId { quantity: 0 }
→ 200 (item deleted from cart)
```

## 🔐 Security Measures

1. **JWT Verification**: Mọi request phải có valid token
2. **Input Validation**: express-validator trên tất cả inputs
3. **MongoDB Injection Prevention**: Mongoose schema validation
4. **Error Messages**: Generic error messages trong response
5. **CORS**: Enabled từ middleware
6. **Rate Limiting**: (Có thể thêm vào future)

## 📈 Scalability Notes

Để scale service này:
1. Thêm Redis caching cho cart (hot data)
2. Implement message queue (RabbitMQ) cho events
3. Thêm database sharding bằng user_id
4. Load balancing với multiple instances
5. CDN cho static assets
