# 🚀 Cart Service - Quick Reference Guide

## 📌 Cấu Trúc Dự Án

```
services/cart-service/
├── src/
│   ├── config/index.js              # ⚙️ Configuration
│   ├── models/                      # 💾 Database models
│   │   ├── Cart.js
│   │   └── CartItem.js
│   ├── controllers/                 # 🎮 Request handlers
│   │   └── cart.controller.js
│   ├── routes/                      # 🛣️ API routes
│   │   └── cart.routes.js
│   ├── middlewares/                 # 🔐 Auth & error
│   │   ├── auth.middleware.js
│   │   └── error.middleware.js
│   ├── services/                    # 🧠 Business logic
│   │   └── cart.services.js
│   └── index.js                     # 🚀 Server entry
├── .env.example                     # 📝 Config template
├── package.json                     # 📦 Dependencies
└── README.md                        # 📖 Documentation
```

## ⚡ Quick Start (5 minutes)

```bash
# 1️⃣ Install
cd services/cart-service
npm install

# 2️⃣ Configure
cp .env.example .env

# 3️⃣ Run
npm run dev

# 4️⃣ Test
curl http://localhost:5003/api/health
```

## 🔌 API Endpoints Summary

| Action | Method | Endpoint |
|--------|--------|----------|
| 🛒 Add product | POST | `/api/cart` |
| 👁️ Get cart | GET | `/api/cart` |
| 📦 Get details | GET | `/api/cart/details` |
| ✏️ Update qty | PUT | `/api/cart/:itemId` |
| 🗑️ Remove item | DELETE | `/api/cart/item/:id` |
| 🧹 Clear cart | DELETE | `/api/cart` |
| ❤️ Health | GET | `/api/health` |

**Base URL:** `http://localhost:5003`
**Auth:** All require `Authorization: Bearer TOKEN` (except `/health`)

---

## 📝 Request/Response Examples

### ➕ Add Product to Cart
```bash
curl -X POST http://localhost:5003/api/cart \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "variationId": "60d5ec49f1b2c72b8c8e4a1a",
    "quantity": 2
  }'
```

**Response (201):**
```json
{
  "message": "Added to cart successfully",
  "cart": {
    "_id": "60d5ec49f1b2c72b8c8e4a2b",
    "user_id": "60d5ec49f1b2c72b8c8e4a1c",
    "items": [
      {
        "_id": "60d5ec49f1b2c72b8c8e4a3d",
        "variation_id": "60d5ec49f1b2c72b8c8e4a1a",
        "quantity": 2,
        "added_at": "2024-01-26T10:30:00.000Z"
      }
    ]
  }
}
```

---

### 👁️ Get Cart
```bash
curl -X GET http://localhost:5003/api/cart \
  -H "Authorization: Bearer TOKEN"
```

**Response (200):**
```json
{
  "cart": {
    "_id": "60d5ec49f1b2c72b8c8e4a2b",
    "user_id": "60d5ec49f1b2c72b8c8e4a1c",
    "items": [
      {
        "_id": "60d5ec49f1b2c72b8c8e4a3d",
        "variation_id": "60d5ec49f1b2c72b8c8e4a1a",
        "quantity": 2
      }
    ],
    "original_price": 0,
    "promotion_amount": 0,
    "total_price": 0
  }
}
```

---

### 📦 Get Cart with Details
```bash
curl -X GET http://localhost:5003/api/cart/details \
  -H "Authorization: Bearer TOKEN"
```

**Response (200):** Cart with product information from product-service

---

### ✏️ Update Quantity
```bash
curl -X PUT http://localhost:5003/api/cart/60d5ec49f1b2c72b8c8e4a3d \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "quantity": 5 }'
```

---

### 🗑️ Remove Product
```bash
curl -X DELETE http://localhost:5003/api/cart/item/60d5ec49f1b2c72b8c8e4a1a \
  -H "Authorization: Bearer TOKEN"
```

---

### 🧹 Clear Cart
```bash
curl -X DELETE http://localhost:5003/api/cart \
  -H "Authorization: Bearer TOKEN"
```

---

## 🔑 Environment Variables

```env
PORT=5003
MONGO_URI=mongodb://localhost:27017/pawcare_cart
JWT_SECRET=pawhouse_dev_secret
PRODUCT_SERVICE_URL=http://localhost:5002
AUTH_SERVICE_URL=http://localhost:5001
```

---

## ❌ Error Codes

| Code | Meaning | Example |
|------|---------|---------|
| **400** | Bad request | Invalid quantity, not enough stock |
| **401** | Unauthorized | Missing/invalid token |
| **403** | Forbidden | No permission |
| **404** | Not found | Cart/item not found |
| **409** | Conflict | Duplicate entry |
| **500** | Server error | Database error |

### Common Error Messages

```json
// Missing token
{ "error": "Missing or invalid authorization header" }

// Invalid token
{ "error": "Token is invalid or expired" }

// Not enough stock
{ "error": "Not enough stock. Only 3 available" }

// Cart is full
{ "error": "Cart is full. Maximum 5 different products allowed" }

// Variation not found
{ "error": "Variation not found or product-service is unavailable" }
```

---

## 🧪 Test Checklist

- [ ] Service starts without errors
- [ ] `/api/health` returns 200
- [ ] Can add product to empty cart
- [ ] Can get cart
- [ ] Can update quantity
- [ ] Can remove product
- [ ] Can clear cart
- [ ] Stock validation works
- [ ] Cart limit (5) works
- [ ] Invalid token returns 401

---

## 🔗 Integration Checklist

- [ ] Cart-service running on port 5003
- [ ] Product-service running on port 5002
- [ ] Auth-service running on port 5001
- [ ] MongoDB running
- [ ] All JWT_SECRET values match
- [ ] MONGO_URI correctly configured
- [ ] Service URLs configured

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| **Port 5003 in use** | `lsof -i :5003` then kill process |
| **MongoDB connection error** | Check MONGO_URI, ensure mongod running |
| **"Cannot find module"** | Run `npm install` |
| **Token validation fails** | Check JWT_SECRET matches |
| **Product-service 404** | Ensure product-service is running |
| **"Cart is full"** | Design limit: 5 items per cart |

---

## 📊 Performance Tips

- ✅ Cart has indexes on: user_id, status
- ✅ CartItem has compound index: {cart_id, variation_id}
- ✅ Stock validation happens at service layer
- ✅ Auto-sync prevents data inconsistency
- ✅ Proper HTTP caching via status codes

---

## 🔐 Security Notes

✅ JWT verification on all protected routes
✅ Input validation on all inputs
✅ Stock validation prevents overbooking
✅ Unique user_id prevents duplicate carts
✅ Error messages don't leak system info

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| **README.md** | Setup & basic usage |
| **CART-SERVICE-GUIDE.md** | Complete API documentation |
| **CODE-ANALYSIS.md** | Technical deep-dive |
| **ARCHITECTURE-DIAGRAMS.md** | Visual diagrams |
| **SUMMARY.md** | Executive summary |
| **DELIVERY-CHECKLIST.md** | Completion checklist |
| **QUICK-REFERENCE.md** | This file! |

---

## 🎯 Common Tasks

### Add Product to Frontend Cart
```javascript
// React example
const response = await fetch('http://localhost:5003/api/cart', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    variationId: productId,
    quantity: 2
  })
});
const { cart } = await response.json();
```

### Fetch Cart for Display
```javascript
const response = await fetch('http://localhost:5003/api/cart/details', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
const { cart } = await response.json();
// Display cart.items with product details
```

### Update Item Quantity
```javascript
const response = await fetch(
  `http://localhost:5003/api/cart/${itemId}`,
  {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ quantity: 5 })
  }
);
```

---

## 📈 Scalability Notes

**Ready for scaling:**
- ✅ Service is independent
- ✅ Separate database
- ✅ Stateless (can run multiple instances)
- ✅ Good index design

**When adding more instances:**
1. Use load balancer (nginx, haproxy)
2. Ensure same MONGO_URI across instances
3. Use process manager (PM2)
4. Monitor with APM tools

---

## 🚀 Deployment Checklist

- [ ] Node.js 14+ installed
- [ ] MongoDB available
- [ ] All services running (.json)
- [ ] .env file configured
- [ ] npm install completed
- [ ] Service starts without errors
- [ ] Health endpoint responds
- [ ] Database has correct collections
- [ ] Indexes created
- [ ] Logs configured

---

## 💡 Pro Tips

1. **Use Postman** - Import requests for easier testing
2. **Check logs** - Console output shows errors clearly
3. **Test stock** - Verify product-service before testing
4. **Set timeout** - 30s default for axios calls
5. **Watch for errors** - Check MongoDB logs if issues
6. **Monitor with** - `npm run dev` shows real-time logs

---

## 🎓 Learning Path

1. **Start here** → README.md
2. **Then read** → CART-SERVICE-GUIDE.md
3. **Understand** → CODE-ANALYSIS.md
4. **Visualize** → ARCHITECTURE-DIAGRAMS.md
5. **Verify** → DELIVERY-CHECKLIST.md

---

## 📞 Quick Help

**Service won't start?**
- Check port 5003 availability
- Verify MONGO_URI connection
- Check all required dependencies installed

**API returns 401?**
- Verify JWT token is valid
- Check "Authorization: Bearer TOKEN" format
- Ensure JWT_SECRET matches

**Can't add to cart?**
- Verify variationId exists in product-service
- Check variation status is 'active'
- Ensure stock is sufficient

**Need more help?**
- Read error message carefully
- Check appropriate documentation file
- Review code in src/ folder

---

**Last Updated:** January 26, 2025
**Version:** 1.0.0
**Status:** ✅ Ready to Use
