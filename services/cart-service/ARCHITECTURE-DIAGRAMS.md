# 🏗️ Cart Service Architecture Diagrams

## 1. Microservice Architecture Overview

```
┌───────────────────────────────────────────────────────────────┐
│                        Frontend (React)                       │
│                      Running on Port 3000                     │
└────────────┬──────────────┬──────────────┬────────────────────┘
             │              │              │
    ┌────────┴───┐  ┌───────┴────┐  ┌─────┴─────────┐
    │            │  │            │  │               │
    ↓            ↓  ↓            ↓  ↓               ↓
┌─────────┐ ┌──────────────┐ ┌──────────────┐ ┌─────────────┐
│ BROWSER │ │ BROWSER CACHE│ │ BROWSER CACHE│ │ BROWSER API │
│ STORAGE │ │ (IndexedDB)  │ │ (LocalStorage│ │  PROVIDER   │
└────┬────┘ └──────────────┘ └──────────────┘ └─────────────┘
     │
     │ HTTP/JSON with JWT Token
     │
     ├─────────────┬────────────────┬──────────────┐
     │             │                │              │
     ↓             ↓                ↓              ↓
  ┌──────────┐ ┌──────────┐ ┌─────────────┐ ┌──────────┐
  │ API GW   │ │ AUTH SVC │ │ PRODUCT SVC │ │ CART SVC │
  │ :5000    │ │ :5001    │ │ :5002       │ │ :5003    │
  │ (opt.)   │ │          │ │             │ │          │
  └──────────┘ └──────────┘ └─────────────┘ └──────────┘
              │              │               │
              └──────────────┼───────────────┘
                             │
                    ┌────────┴────────┐
                    ↓                 ↓
              ┌────────────┐   ┌────────────┐
              │ MongoDB    │   │ MongoDB    │
              │ (pawcare)  │   │ (pawcare_  │
              │            │   │  cart)     │
              └────────────┘   └────────────┘
```

## 2. Cart Service Internal Flow

```
HTTP Request arrives with JWT Token
        │
        ↓
┌─────────────────────────────────┐
│ Express Server (index.js)       │
│ - CORS enabled                  │
│ - JSON body parser              │
│ - Error handler middleware      │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│ Routes (cart.routes.js)         │
│ - Input validation              │
│ - Route matching                │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│ Auth Middleware                 │
│ - Verify JWT token              │
│ - Extract user info             │
│ - Set req.user                  │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│ Controller (cart.controller.js) │
│ - Parse request body            │
│ - Basic validation              │
│ - Call services                 │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│ Services (cart.services.js)     │
│ - Business logic                │
│ - Database queries              │
│ - External API calls            │
└────────┬────────────────────────┘
         │
         ├─→ Models (Cart.js, CartItem.js)
         │   └─→ MongoDB operations
         │
         └─→ Axios (product-service)
             └─→ Stock validation
         │
         ↓
┌─────────────────────────────────┐
│ Controller Response             │
│ - Format data                   │
│ - Set status code               │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│ Error Handler (if error)        │
│ - Format error message          │
│ - Set error status code         │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│ JSON Response to Client         │
└─────────────────────────────────┘
```

## 3. Add to Cart - Detailed Logic Flow

```
START: POST /api/cart
       { variationId, quantity }
        │
        ↓
    ┌─────────────────┐
    │ Validate Input  │
    │ - Has variation?│
    │ - Has quantity? │
    │ - Qty >= 1?     │
    └────┬────────────┘
         │ (Invalid)
         ├──→ 400 Bad Request
         │
         ↓ (Valid)
    ┌─────────────────────────┐
    │ Get Cart by User ID     │
    │ - Find existing cart    │
    │ - Count items (if exists)
    └────┬────────────────────┘
         │
         ├─ If cart has >= 5 items
         │  ├──→ 400 "Cart is full"
         │
         ↓ (Cart has < 5 items or new)
    ┌──────────────────────────────────┐
    │ Call Product Service             │
    │ GET /api/products/variations/:id │
    └────┬─────────────────────────────┘
         │
         ├─ Service unavailable
         │  ├──→ 400 "Service error"
         │
         ├─ Variation not found
         │  ├──→ 400 "Variation not found"
         │
         ├─ Variation inactive/deleted
         │  ├──→ 400 "Not available"
         │
         ↓ (Variation exists & active)
    ┌─────────────────────────┐
    │ Check Stock             │
    │ stock >= quantity?      │
    └────┬────────────────────┘
         │ (Not enough)
         ├──→ 400 "Not enough stock"
         │
         ↓ (Enough stock)
    ┌──────────────────────────┐
    │ Create/Get Cart          │
    │ - Create if doesn't exist│
    └────┬─────────────────────┘
         │
         ↓
    ┌────────────────────────────┐
    │ Check CartItem exists?     │
    │ cart_id + variation_id     │
    └────┬───────────────────────┘
         │
         ├─ (Yes) CartItem exists
         │        │
         │        ↓
         │   ┌──────────────────────┐
         │   │ Add to Qty           │
         │   │ cartItem.qty += qty  │
         │   │ Check stock again    │
         │   └──────┬───────────────┘
         │          │
         │          ├─ (No stock)
         │          │  ├──→ 400 "Not enough"
         │          │
         │          ↓ (OK)
         │       Save CartItem
         │
         └─ (No) Create new CartItem
                  │
                  ↓
              Create CartItem
              Add to Cart.items[]
              Save Cart
         │
         ↓
    ┌─────────────────────────┐
    │ Populate & Return Cart  │
    │ - Join with CartItems   │
    └────┬────────────────────┘
         │
         ↓
    ┌─────────────────────────┐
    │ 201 Created             │
    │ { cart: {...} }         │
    └─────────────────────────┘
         │
         END
```

## 4. Database Relationships

```
MongoDB Collections
┌─────────────────────────────────────────┐
│              DATABASE                   │
│          pawcare_cart                   │
└─────────────────────────────────────────┘
         │
         ├─────────────────────────────────┐
         │                                 │
         ↓                                 ↓
    ┌──────────────┐              ┌──────────────┐
    │ carts        │              │ cartitems    │
    ├──────────────┤              ├──────────────┤
    │ _id: ObjectId│              │ _id: ObjectId│
    │              │              │              │
    │ user_id:     │◄─────┐       │ cart_id:     │
    │ ObjectId     │      │ ref   │ ObjectId     │
    │ (UNIQUE)     │      │       │              │
    │              │      │       │ variation_id:│
    │ items:       │────┐ │       │ ObjectId     │
    │ [ObjectId]   │    │ │       │              │
    │ (refs)       │    │ │       │ quantity:    │
    │              │    │ │       │ Number (>=1) │
    │ original_    │    │ │       │              │
    │ price: Num   │    │ │       │ added_at:    │
    │              │    │ │       │ Date         │
    │ promotion_   │    │ │       │              │
    │ amount: Num  │    │ │       │ timestamps   │
    │              │    │ │       └──────────────┘
    │ total_price: │    │ │
    │ Number       │    │ │       Compound Index:
    │              │    │ │       { cart_id: 1,
    │ status:      │    │ │         variation_id: 1 }
    │ String       │    │ │
    │              │    │ │
    │ timestamps   │    │ │
    └──────────────┘    │ │
                        └─┘
    Indexes:
    - user_id: 1 (UNIQUE)
    - status: 1
```

## 5. API Endpoint Routes

```
┌─────────────────────────────────────────────────────────┐
│         Cart Service API Routes                         │
│         Base URL: http://localhost:5003/api/cart        │
└─────────────────────────────────────────────────────────┘

GET /
├─ Auth: Required
├─ Purpose: Get user's cart
├─ Body: (none)
├─ Response: { cart: {...} }
└─ Status: 200

POST /
├─ Auth: Required
├─ Purpose: Add product to cart
├─ Body: { variationId: String, quantity: Number }
├─ Response: { cart: {...} }
└─ Status: 201

GET /details
├─ Auth: Required
├─ Purpose: Get cart with product info
├─ Body: (none)
├─ Response: { cart: { items: [...details] } }
└─ Status: 200

PUT /:itemId
├─ Auth: Required
├─ Purpose: Update item quantity
├─ Body: { quantity: Number }
├─ Response: { cart: {...} }
└─ Status: 200

DELETE /item/:variationId
├─ Auth: Required
├─ Purpose: Remove product from cart
├─ Body: (none)
├─ Response: { cart: {...} }
└─ Status: 200

DELETE /
├─ Auth: Required
├─ Purpose: Clear entire cart
├─ Body: (none)
├─ Response: { cart: {...} }
└─ Status: 200

GET /api/health
├─ Auth: NOT Required
├─ Purpose: Health check
├─ Body: (none)
├─ Response: { status: "ok", service: "cart-service" }
└─ Status: 200
```

## 6. Error Handling Flow

```
┌──────────────────────────────┐
│   Request comes in           │
└────────────┬─────────────────┘
             │
             ↓
    ┌─────────────────────┐
    │ Route Validation    │
    │ (express-validator) │
    └────┬────────────────┘
         │ Validation Error
         ├──→ 400 { errors: [...] }
         │
         ↓ Valid
    ┌────────────────────────┐
    │ Auth Middleware        │
    │ (JWT verify)           │
    └────┬───────────────────┘
         │ Auth Error
         ├──→ 401 { error: "..." }
         │
         ↓ Authenticated
    ┌────────────────────────┐
    │ Controller             │
    │ (Call Service)         │
    └────┬───────────────────┘
         │ Service throws Error
         ├──→ Caught in try-catch
         │    ├──→ 400 { error: "..." }
         │
         ↓ Success
    ┌────────────────────────┐
    │ Response               │
    │ (20x with data)        │
    └────────────────────────┘
             │
         Uncaught Error
             │
             ↓
    ┌────────────────────────┐
    │ Error Handler Middleware
    │ (error.middleware.js)  │
    └────┬───────────────────┘
         │
         ├─ ValidationError
         │  └──→ 400
         ├─ CastError (invalid ID)
         │  └──→ 400
         ├─ Duplicate Key (E11000)
         │  └──→ 409
         └─ Generic Error
            └──→ 500
```

## 7. Service to Service Communication

```
┌──────────────────────────────────┐
│    Cart Service (:5003)          │
│  Needs to validate variation     │
└────────┬─────────────────────────┘
         │
         │ axios.get(
         │   'http://localhost:5002/
         │    api/products/variations/:id',
         │   { headers: {
         │     'Authorization': 'Bearer ...'
         │   }}
         │ )
         │
         ↓
┌──────────────────────────────────┐
│    Product Service (:5002)       │
│  Returns variation details       │
└────────┬─────────────────────────┘
         │
         │ {
         │   variation: {
         │     _id: '...',
         │     sku: '...',
         │     stock: 10,
         │     price: 150000,
         │     status: 'active',
         │     isDeleted: false
         │   }
         │ }
         │
         ↓
┌──────────────────────────────────┐
│    Cart Service validates        │
│  - Is status === 'active'?       │
│  - Is stock >= quantity?         │
│  - Is not deleted?               │
└──────────────────────────────────┘
```

## 8. Complete Request-Response Cycle

```
┌─────────────────────────────────────┐
│ 1. FRONTEND SENDS REQUEST           │
├─────────────────────────────────────┤
│ POST /api/cart                      │
│ Authorization: Bearer xyz.abc.def   │
│ Content-Type: application/json      │
│                                     │
│ {                                   │
│   "variationId": "obj_id_123",      │
│   "quantity": 2                     │
│ }                                   │
└─────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────┐
│ 2. CART SERVICE RECEIVES            │
├─────────────────────────────────────┤
│ ✓ Parse JSON body                   │
│ ✓ Verify JWT token → user: {...}    │
│ ✓ Validate inputs                   │
│ ✓ Get/create cart                   │
│ ✓ Call product-service              │
│ ✓ Save to MongoDB                   │
└─────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────┐
│ 3. CART SERVICE SENDS RESPONSE      │
├─────────────────────────────────────┤
│ HTTP 201 Created                    │
│ Content-Type: application/json      │
│                                     │
│ {                                   │
│   "message": "Added successfully",  │
│   "cart": {                         │
│     "_id": "cart_id",               │
│     "user_id": "user_id",           │
│     "items": [                      │
│       {                             │
│         "_id": "item_id",           │
│         "variation_id": "var_id",   │
│         "quantity": 2,              │
│         "added_at": "2024-01-26..." │
│       }                             │
│     ],                              │
│     "original_price": 0,            │
│     "promotion_amount": 0,          │
│     "total_price": 0                │
│   }                                 │
│ }                                   │
└─────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────┐
│ 4. FRONTEND PROCESSES RESPONSE      │
├─────────────────────────────────────┤
│ ✓ Update Redux/State                │
│ ✓ Update UI (cart count, etc)       │
│ ✓ Show success notification         │
│ ✓ Proceed with user flow            │
└─────────────────────────────────────┘
```

---

**Diagrams created for visual understanding of cart-service architecture**
