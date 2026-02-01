# 🧪 HƯỚNG DẪN TEST CHỨC NĂNG CREATE STOCK ENTRY

## ✅ CHECKLIST KIỂM TRA

### Backend (Product Service - Port 5002)
- [x] Models: Warehouse, StockLevel, StockMovement ✅
- [x] Service: stock.service.js - createStockEntry() ✅
- [x] Controller: stock.controller.js - createEntry() ✅
- [x] Routes: /api/stock/* với authenticate middleware ✅
- [x] Đăng ký: app.use('/api/stock', stockRoutes) ✅

### Frontend
- [x] Component: CreateStockEntryPage.jsx ✅
- [x] Route: /quan-tri/nhap-kho ✅
- [x] API calls: GET warehouses, GET products, POST entry ✅

---

## 🚀 CÁC BƯỚC TEST

### **BƯỚC 1: Khởi động Services**

```bash
# Terminal 1: Product Service
cd d:\SPRING26\WDP301\PawCare_Project\pawcare\services\product-service
npm run dev
# Phải thấy: "Product Service running on port 5002"

# Terminal 2: Auth Service  
cd d:\SPRING26\WDP301\PawCare_Project\pawcare\services\auth-service
npm run dev
# Phải thấy: "Auth Service running on port 5001"

# Terminal 3: Frontend
cd d:\SPRING26\WDP301\PawCare_Project\pawcare\frontend
npm run dev
# Phải thấy: "Local: http://localhost:5173"
```

### **BƯỚC 2: Login để lấy Token**

1. Mở browser: http://localhost:5173/login
2. Login với tài khoản admin
3. F12 → Application → Local Storage → Tìm `pawhouse_token`
4. Copy token

### **BƯỚC 3: Test API bằng Postman/Thunder Client**

#### 3.1. Tạo Warehouse
```http
POST http://localhost:5002/api/stock/warehouses
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Kho Hà Nội",
  "code": "WH-HN-01",
  "address": {
    "street": "123 Phố Huế",
    "city": "Hà Nội",
    "country": "Vietnam"
  }
}
```

**Response mong đợi (201):**
```json
{
  "message": "Tạo kho thành công",
  "warehouse": {
    "_id": "...",
    "name": "Kho Hà Nội",
    "code": "WH-HN-01",
    "isActive": true
  }
}
```

#### 3.2. Lấy danh sách Warehouses
```http
GET http://localhost:5002/api/stock/warehouses
Authorization: Bearer YOUR_TOKEN
```

**Response mong đợi (200):**
```json
{
  "warehouses": [
    {
      "_id": "...",
      "name": "Kho Hà Nội",
      "code": "WH-HN-01",
      "isActive": true
    }
  ]
}
```

#### 3.3. Lấy danh sách Products
```http
GET http://localhost:5002/api/products?limit=10
Authorization: Bearer YOUR_TOKEN
```

#### 3.4. Tạo Stock Entry
```http
POST http://localhost:5002/api/stock/entry
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "productId": "YOUR_PRODUCT_ID",
  "warehouseId": "YOUR_WAREHOUSE_ID",
  "quantity": 100,
  "reason": "Nhập hàng từ nhà cung cấp ABC"
}
```

**Response mong đợi (201):**
```json
{
  "message": "Tạo stock entry thành công",
  "stockLevel": {
    "_id": "...",
    "productId": { "name": "...", "sku": "..." },
    "warehouseId": { "name": "Kho Hà Nội", "code": "WH-HN-01" },
    "quantity": 100,
    "availableQuantity": 100
  },
  "movement": {
    "type": "IN",
    "quantity": 100,
    "reason": "Nhập hàng từ nhà cung cấp ABC"
  }
}
```

### **BƯỚC 4: Test Frontend**

1. Mở: http://localhost:5173/quan-tri/nhap-kho
2. Kiểm tra:
   - ✅ Trang load thành công
   - ✅ Dropdown "Sản Phẩm" có danh sách
   - ✅ Dropdown "Kho" có danh sách
   - ✅ Stats cards hiển thị đúng số liệu
3. Điền form:
   - Chọn sản phẩm
   - Chọn kho
   - Nhập số lượng: 50
   - Nhập lý do: "Test nhập kho"
4. Click "Tạo Phiếu Nhập Kho"
5. Kiểm tra:
   - ✅ Thấy thông báo xanh "Tạo phiếu nhập kho thành công!"
   - ✅ Form reset về trống
   - ✅ Console không có lỗi đỏ

### **BƯỚC 5: Verify trong Database**

```http
GET http://localhost:5002/api/stock/levels
Authorization: Bearer YOUR_TOKEN
```

Phải thấy stock level với quantity đã tăng.

---

## 🐛 XỬ LÝ LỖI

### Lỗi 500: Internal Server Error

**Nguyên nhân:**
- Token hết hạn hoặc không hợp lệ
- Database chưa connect
- Model không đúng

**Cách fix:**
1. Check log của product-service
2. Login lại để lấy token mới
3. Kiểm tra MongoDB đang chạy

### Lỗi 404: Warehouse/Product not found

**Nguyên nhân:**
- Chưa tạo warehouse
- ID không đúng

**Cách fix:**
1. Tạo warehouse trước qua API
2. Kiểm tra ID có đúng định dạng MongoDB ObjectId

### Lỗi 401: Unauthorized

**Nguyên nhân:**
- Chưa login
- Token không có trong header

**Cách fix:**
1. Login lại
2. Kiểm tra localStorage có `pawhouse_token`

---

## 📝 NOTES

- Product Service chạy port **5002**
- Auth Service chạy port **5001**
- Frontend chạy port **5173**
- Tất cả API stock đều cần **authentication**
- Token được lưu trong localStorage với key `pawhouse_token`
