# 📋 TÀI LIỆU DEMO - CHỨC NĂNG QUẢN LÝ BÀI VIẾT (POST)

**Sinh viên:** [Tên của bạn]  
**Dự án:** PawCare - Hệ thống chăm sóc thú cưng  
**Ngày:** 20/01/2026

---

## 📚 MỤC LỤC

1. [Tổng quan hệ thống](#1-tổng-quan-hệ-thống)
2. [Chức năng 1: Xem danh sách bài viết](#2-chức-năng-1-xem-danh-sách-bài-viết)
3. [Chức năng 2: Xem chi tiết bài viết](#3-chức-năng-2-xem-chi-tiết-bài-viết)
4. [Chức năng 3: Tạo bài viết mới](#4-chức-năng-3-tạo-bài-viết-mới)
5. [Câu hỏi có thể gặp và trả lời](#5-câu-hỏi-có-thể-gặp-và-trả-lời)

---

## 1. TỔNG QUAN HỆ THỐNG

### 1.1. Công nghệ sử dụng

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- RESTful API

**Frontend:**
- React.js
- React Router
- Axios

### 1.2. Kiến trúc

```
Frontend (React) → API Routes → Middleware → Controller → Model → MongoDB
```

### 1.3. Phân quyền
- **Public:** Xem danh sách và chi tiết bài viết đã publish
- **User:** Tạo bài viết (draft), quản lý bài viết của mình
- **Admin:** Quản lý tất cả bài viết, duyệt/publish bài viết

---

## 2. CHỨC NĂNG 1: XEM DANH SÁCH BÀI VIẾT

### 2.1. Mô tả
Hiển thị danh sách các bài viết đã được xuất bản (status = "published") cho người dùng truy cập trang Cộng đồng.

### 2.2. Luồng xử lý

```
┌─────────────────┐
│  CommunityPage  │ (Frontend)
│   Component     │
└────────┬────────┘
         │ useEffect() - loadPosts()
         │
         ▼
    postApi.getPublic()
         │
         ▼
┌────────────────────────┐
│  GET /posts/public     │ (API Route - Public)
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  getPublicPosts()      │ (Controller)
└────────┬───────────────┘
         │
         ├─► Parse query params (page, limit, search)
         ├─► Tạo query: { status: "published" }
         ├─► Tính skip: (page - 1) × limit
         │
         ▼
┌────────────────────────┐
│  MongoDB Query         │
│  - Post.find()         │
│  - populate author     │
│  - populate tags       │
│  - sort + pagination   │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  Response              │
│  { posts, pagination } │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  Frontend render       │
│  Grid 3 columns        │
│  Search, Filter        │
└────────────────────────┘
```

### 2.3. Code Backend chính

**File:** `backend/controllers/post.controller.js`

```javascript
async getPublicPosts(req, res) {
  // 1. Nhận query parameters
  const { page = 1, limit = 20, search } = req.query;
  
  // 2. Tạo query filter - chỉ lấy published
  const query = { status: "published" };
  if (search) {
    query.$text = { $search: search };
  }
  
  // 3. Tính toán pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  // 4. Query database SONG SONG (tối ưu performance)
  const [posts, total] = await Promise.all([
    Post.find(query)
      .populate("authorId", "email profile")    // Lấy info tác giả
      .populate("tagIds", "name slug")          // Lấy tags
      .sort({ publishedAt: -1, createdAt: -1 }) // Mới nhất lên đầu
      .skip(skip)
      .limit(parseInt(limit)),
    Post.countDocuments(query)                  // Đếm tổng
  ]);
  
  // 5. Trả về response
  res.json({
    posts,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  });
}
```

### 2.4. Điểm đặc biệt

✅ **Promise.all():** Query song song để tối ưu performance  
✅ **Text Index:** Hỗ trợ tìm kiếm full-text trong title, excerpt, content  
✅ **Populate:** Tự động lấy thông tin tác giả và tags  
✅ **Pagination:** Hỗ trợ phân trang, không load hết tất cả posts  

### 2.5. Demo trên Postman/Browser

**Request:**
```
GET http://localhost:5000/api/posts/public?page=1&limit=10&search=chó
```

**Response:**
```json
{
  "posts": [
    {
      "_id": "65a1b2c3...",
      "title": "Cách chăm sóc chó con",
      "slug": "cach-cham-soc-cho-con",
      "excerpt": "Hướng dẫn chi tiết...",
      "status": "published",
      "publishedAt": "2026-01-20T10:00:00Z",
      "authorId": {
        "email": "user@example.com",
        "profile": { "fullName": "Nguyễn Văn A" }
      },
      "tagIds": [
        { "name": "Chăm sóc", "slug": "cham-soc" }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

---

## 3. CHỨC NĂNG 2: XEM CHI TIẾT BÀI VIẾT

### 3.1. Mô tả
Hiển thị toàn bộ nội dung của một bài viết khi người dùng click vào. Sử dụng **slug** trong URL thay vì ID để SEO-friendly.

### 3.2. Luồng xử lý

```
┌─────────────────┐
│ PostDetailPage  │ (Frontend)
└────────┬────────┘
         │ useParams() - lấy slug từ URL
         │ URL: /cong-dong/cach-cham-soc-cho-con
         │                     └─ slug này
         ▼
    postApi.getBySlug(slug)
         │
         ▼
┌────────────────────────┐
│  GET /posts/slug/:slug │ (API Route - Public)
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  getBySlug()           │ (Controller)
└────────┬───────────────┘
         │
         ├─► Post.findOne({ slug })
         ├─► populate author & tags
         ├─► Kiểm tra tồn tại
         │
         ▼
┌────────────────────────┐
│  Response: { post }    │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  Frontend render       │
│  - Cover image         │
│  - Title, metadata     │
│  - Parse Markdown      │
│  - Share buttons       │
│  - Related posts       │
└────────────────────────┘
```

### 3.3. Code Backend chính

**File:** `backend/controllers/post.controller.js`

```javascript
async getBySlug(req, res) {
  // 1. Tìm bài viết theo slug (từ URL)
  const post = await Post.findOne({ slug: req.params.slug })
    .populate("authorId", "email profile")
    .populate("tagIds", "name slug");
  
  // 2. Kiểm tra tồn tại
  if (!post) {
    return res.status(404).json({ message: "Không tìm thấy bài viết" });
  }
  
  // 3. Trả về post
  res.json({ post });
}
```

### 3.4. Xử lý Markdown trên Frontend

```javascript
const renderMarkdown = (content) => {
  return content.split('\n').map((line, i) => {
    // Headings: #, ##, ###
    if (line.startsWith('### ')) return <h3>{line.substring(4)}</h3>;
    if (line.startsWith('## ')) return <h2>{line.substring(3)}</h2>;
    if (line.startsWith('# ')) return <h1>{line.substring(2)}</h1>;
    
    // Lists: -, *, 1.
    if (line.startsWith('- ')) return <li>{line.substring(2)}</li>;
    
    // Bold: **text**, Italic: *text*, Code: `code`
    let processed = line
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>');
    
    return <p dangerouslySetInnerHTML={{ __html: processed }} />;
  });
};
```

### 3.5. Điểm đặc biệt

✅ **Slug-based URL:** `/cong-dong/cach-cham-soc-cho-con` (SEO-friendly)  
✅ **Markdown support:** Hỗ trợ format văn bản phong phú  
✅ **Progress bar:** Hiển thị % đọc bài viết  
✅ **Share social:** Facebook, Twitter, Copy link  

### 3.6. Demo

**Request:**
```
GET http://localhost:5000/api/posts/slug/cach-cham-soc-cho-con
```

**Response:**
```json
{
  "post": {
    "_id": "65a1b2c3...",
    "title": "Cách chăm sóc chó con",
    "slug": "cach-cham-soc-cho-con",
    "content": "## Giới thiệu\n\nChó con cần được chăm sóc đặc biệt...",
    "coverImageUrl": "https://cloudinary.com/...",
    "status": "published",
    "publishedAt": "2026-01-20T10:00:00Z",
    "authorId": {
      "email": "user@example.com",
      "profile": { "fullName": "Nguyễn Văn A" }
    }
  }
}
```

---

## 4. CHỨC NĂNG 3: TẠO BÀI VIẾT MỚI

### 4.1. Mô tả
Cho phép người dùng đã đăng nhập tạo bài viết mới. Bài viết của user thường sẽ là **draft** và cần admin duyệt trước khi publish.

### 4.2. Luồng xử lý

```
┌─────────────────┐
│ CreatePostPage  │ (Frontend)
└────────┬────────┘
         │ Kiểm tra login (localStorage token)
         │ Nếu chưa login → redirect /login
         │
         ▼
┌─────────────────┐
│ UserPostForm    │
│ - Title input   │
│ - Content input │
│ - Image URL     │
│ - Preview       │
└────────┬────────┘
         │ Submit form
         │
         ▼
    postApi.create(formData)
    Header: Bearer <token>
         │
         ▼
┌────────────────────────┐
│  POST /posts           │ (API Route)
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  authenticate()        │ (Middleware)
│  - Verify JWT token    │
│  - Load user info      │
│  - Gắn req.user        │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  create()              │ (Controller)
└────────┬───────────────┘
         │
         ├─► Validate: title & content bắt buộc
         ├─► Check slug trùng
         ├─► Generate slug từ title (xử lý tiếng Việt)
         ├─► Xác định status:
         │   • Admin + "published" → published
         │   • Còn lại → draft
         ├─► Set publishedAt (nếu published)
         │
         ▼
┌────────────────────────┐
│  MongoDB               │
│  Post.create()         │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  Populate author/tags  │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  Response 201 Created  │
│  { post }              │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│  Frontend redirect     │
│  → /cong-dong          │
│  Alert: Thành công!    │
└────────────────────────┘
```

### 4.3. Code Backend chính

**File:** `backend/controllers/post.controller.js`

```javascript
async create(req, res) {
  const { title, slug, excerpt, content, coverImageUrl, status, tagIds } = req.body;
  
  // 1. VALIDATE
  if (!title || !content) {
    return res.status(400).json({ message: "Tiêu đề và nội dung là bắt buộc" });
  }
  
  // 2. KIỂM TRA SLUG TRÙNG
  if (slug) {
    const existingPost = await Post.findOne({ slug });
    if (existingPost) {
      return res.status(400).json({ message: "Slug đã tồn tại" });
    }
  }
  
  // 3. TẠO SLUG TỰ ĐỘNG (xử lý tiếng Việt)
  const autoSlug = slug || title
    .toLowerCase()
    .normalize("NFD")                    // Chuẩn hóa Unicode
    .replace(/[\u0300-\u036f]/g, "")    // Bỏ dấu
    .replace(/đ/g, "d")                  // đ → d
    .replace(/[^a-z0-9]+/g, "-")        // Ký tự đặc biệt → -
    .replace(/(^-|-$)/g, "");           // Xóa - đầu/cuối
  
  // 4. PHÂN QUYỀN STATUS
  const postStatus = req.user.roles?.includes("admin") && status === "published"
    ? "published"  // Admin publish trực tiếp
    : "draft";     // User → draft (cần duyệt)
  
  // 5. TẠO POST DATA
  const postData = {
    title,
    slug: autoSlug,
    excerpt,
    content,
    coverImageUrl,
    status: postStatus,
    authorId: req.user._id,
    tagIds: tagIds || []
  };
  
  // 6. SET PUBLISHED DATE
  if (postData.status === "published") {
    postData.publishedAt = new Date();
  }
  
  // 7. TẠO POST
  const post = await Post.create(postData);
  
  // 8. POPULATE & RETURN
  const populatedPost = await Post.findById(post._id)
    .populate("authorId", "email profile")
    .populate("tagIds", "name slug");
  
  res.status(201).json({ post: populatedPost });
}
```

### 4.4. Xử lý slug tiếng Việt

**Input:** `"Cách Chăm Sóc Chó & Mèo 🐶🐱"`

**Process:**
```javascript
"Cách Chăm Sóc Chó & Mèo 🐶🐱"
→ "cách chăm sóc chó & mèo 🐶🐱"     // toLowerCase()
→ "cach cham soc cho & meo 🐶🐱"     // normalize + bỏ dấu
→ "cach-cham-soc-cho-meo"            // thay ký tự đặc biệt
```

**Output:** `"cach-cham-soc-cho-meo"`

### 4.5. Logic phân quyền

| User Role | Request status | Kết quả | Lý do |
|-----------|---------------|---------|-------|
| **Admin** | "published" | ✅ `published` | Admin được publish trực tiếp |
| **Admin** | "draft" | `draft` | Admin muốn lưu nháp |
| **User** | "published" | ❌ `draft` | User không được publish |
| **User** | "draft" | `draft` | User chỉ tạo được draft |

### 4.6. Điểm đặc biệt

✅ **Auto slug generation:** Tự động tạo slug từ tiêu đề, xử lý tiếng Việt  
✅ **Security:** User không thể tự publish, phải qua admin duyệt  
✅ **Validation:** Kiểm tra dữ liệu bắt buộc và slug trùng  
✅ **Populate:** Trả về data đầy đủ ngay sau khi tạo  

### 4.7. Demo

**Request:**
```http
POST http://localhost:5000/api/posts
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "title": "Cách chăm sóc chó con",
  "excerpt": "Hướng dẫn chi tiết cách chăm sóc chó con từ 1-3 tháng tuổi",
  "content": "## Giới thiệu\n\nChó con cần được chăm sóc đặc biệt...",
  "coverImageUrl": "https://cloudinary.com/...",
  "status": "published",
  "tagIds": ["60a1b2c3...", "60a1b2c4..."]
}
```

**Response (User thường):**
```json
{
  "post": {
    "_id": "65a1b2c3...",
    "title": "Cách chăm sóc chó con",
    "slug": "cach-cham-soc-cho-con",
    "excerpt": "Hướng dẫn chi tiết...",
    "content": "## Giới thiệu...",
    "status": "draft",         ← User không được publish
    "publishedAt": null,
    "authorId": {
      "email": "user@example.com",
      "profile": { "fullName": "Nguyễn Văn A" }
    },
    "createdAt": "2026-01-20T10:30:00Z"
  }
}
```

---

## 5. CÂU HỎI CÓ THỂ GẶP VÀ TRẢ LỜI

### 5.1. Câu hỏi về kiến trúc

**Q1: Em giải thích luồng xử lý từ Frontend đến Database như thế nào?**

**Trả lời:**
```
1. Frontend (React Component) gọi API bằng axios
2. Request đi qua API Routes (Express Router)
3. Middleware xử lý (authenticate, validate)
4. Controller nhận request, xử lý logic
5. Model tương tác với MongoDB qua Mongoose
6. Dữ liệu trả về qua Controller → Frontend
7. Frontend render UI
```

**Q2: Tại sao em dùng Express.js và MongoDB?**

**Trả lời:**
- **Express:** Framework Node.js phổ biến, dễ học, middleware mạnh mẽ
- **MongoDB:** NoSQL phù hợp với data linh hoạt (posts có content dài, tags dynamic)
- **Mongoose:** ODM giúp định nghĩa schema, validation, populate relationships

---

### 5.2. Câu hỏi về tối ưu performance

**Q3: Em tối ưu performance như thế nào trong getPublicPosts?**

**Trả lời:**
1. **Promise.all():** Query song song posts và total count → Nhanh hơn 50%
2. **Index:** 
   - Text index cho search: `{ title: 'text', excerpt: 'text', content: 'text' }`
   - Compound index: `{ status: 1, publishedAt: -1 }`
3. **Pagination:** Chỉ load 20 posts/trang, không load hết
4. **Select fields:** Populate chỉ lấy field cần thiết: `"email profile"`
5. **Caching (future):** Có thể cache bằng Redis

**Q4: Tại sao em dùng Promise.all() thay vì await tuần tự?**

**Trả lời:**
```javascript
// ❌ CHẬM (Sequential)
const posts = await Post.find()...;  // 100ms
const total = await Post.countDocuments(); // 50ms
// Tổng: 150ms

// ✅ NHANH (Parallel)
const [posts, total] = await Promise.all([...]); 
// Tổng: 100ms (chạy đồng thời)
```

---

### 5.3. Câu hỏi về bảo mật

**Q5: Em xử lý authentication và authorization như thế nào?**

**Trả lời:**

**Authentication (Xác thực):**
1. User login → Server tạo JWT token
2. Frontend lưu token vào localStorage
3. Mỗi request gửi kèm: `Authorization: Bearer <token>`
4. Middleware `authenticate()` verify token
5. Nếu hợp lệ → gắn `req.user`, cho phép tiếp tục

**Authorization (Phân quyền):**
```javascript
// Middleware isAdmin
if (!req.user.roles?.includes("admin")) {
  return res.status(403).json({ message: "Forbidden" });
}
```

**Q6: Tại sao user không thể tự publish bài viết?**

**Trả lời:**
- **Kiểm duyệt nội dung:** Tránh spam, nội dung không phù hợp
- **Chất lượng:** Admin review bài viết trước khi công khai
- **Quy trình:** Draft → Admin duyệt → Publish
- **Code:**
```javascript
status: req.user.roles?.includes("admin") && status === "published" 
  ? "published" 
  : "draft"
```

---

### 5.4. Câu hỏi về xử lý dữ liệu

**Q7: Em xử lý slug tiếng Việt như thế nào?**

**Trả lời:**
```javascript
"Đồ Chơi Cho Chó & Mèo"
→ toLowerCase()           // "đồ chơi cho chó & mèo"
→ normalize("NFD")        // Tách dấu ra
→ replace dấu             // "do choi cho cho & meo"
→ replace /đ/g, "d"       // Xử lý đ đặc biệt
→ replace ký tự đặc biệt  // "do-choi-cho-cho-meo"
→ trim dấu - đầu/cuối     // "do-choi-cho-cho-meo"
```

**Q8: Text index hoạt động như thế nào?**

**Trả lời:**
```javascript
// Define trong Model
postSchema.index({ title: 'text', excerpt: 'text', content: 'text' });

// Sử dụng trong Controller
query.$text = { $search: "chó mèo" };

// MongoDB tự động:
// - Tìm từ "chó" HOẶC "mèo"
// - Xử lý lowercase, stemming
// - Rank theo mức độ liên quan
```

---

### 5.5. Câu hỏi về database

**Q9: Populate trong Mongoose là gì? Tại sao em dùng?**

**Trả lời:**

**Populate:** Tự động lấy dữ liệu từ collection khác dựa trên reference

**TRƯỚC populate:**
```json
{
  "authorId": "507f1f77bcf86cd799439011"  // Chỉ có ID
}
```

**SAU populate:**
```json
{
  "authorId": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "profile": { "fullName": "Nguyễn Văn A" }
  }
}
```

**Lợi ích:**
- Frontend nhận đủ data trong 1 request
- Không cần gọi thêm API lấy user info
- Tối ưu network requests

**Q10: Index trong MongoDB là gì? Em dùng index nào?**

**Trả lời:**

**Index:** Cấu trúc dữ liệu giúp tìm kiếm nhanh hơn (như mục lục sách)

**Em dùng 2 index:**
```javascript
// 1. Text index - cho search
postSchema.index({ title: 'text', excerpt: 'text', content: 'text' });

// 2. Compound index - cho query + sort
postSchema.index({ status: 1, publishedAt: -1 });
```

**Lợi ích:**
- Query nhanh hơn 100-1000 lần
- Text search mạnh mẽ
- Sort hiệu quả

---

### 5.6. Câu hỏi về validation

**Q11: Em validate dữ liệu ở đâu và như thế nào?**

**Trả lời:**

**3 lớp validation:**

1. **Frontend (React):**
```javascript
if (!formData.title.trim()) {
  throw new Error("Vui lòng nhập tiêu đề");
}
```

2. **Backend Controller:**
```javascript
if (!title || !content) {
  return res.status(400).json({ message: "..." });
}
```

3. **MongoDB Schema (Mongoose):**
```javascript
title: { type: String, required: true, trim: true }
```

**Q12: Em xử lý lỗi như thế nào?**

**Trả lời:**

**Try-catch + HTTP status codes:**
```javascript
try {
  // Logic
} catch (error) {
  console.error("Error:", error);
  res.status(500).json({ message: "Lỗi server" });
}
```

**HTTP Status:**
- 200: OK
- 201: Created
- 400: Bad Request (validation fail)
- 401: Unauthorized (chưa login)
- 403: Forbidden (không có quyền)
- 404: Not Found
- 500: Internal Server Error

---

### 5.7. Câu hỏi về Frontend

**Q13: Em render Markdown như thế nào?**

**Trả lời:**
```javascript
const renderMarkdown = (content) => {
  return content.split('\n').map((line, i) => {
    // Parse headings: #, ##, ###
    if (line.startsWith('### ')) return <h3>...</h3>;
    
    // Parse lists: -, *
    if (line.startsWith('- ')) return <li>...</li>;
    
    // Parse bold, italic, code
    let processed = line
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>');
    
    return <p dangerouslySetInnerHTML={{ __html: processed }} />;
  });
};
```

**Q14: Em xử lý pagination trên Frontend như thế nào?**

**Trả lời:**
```javascript
// 1. Nhận pagination từ API
const { posts, pagination } = await postApi.getPublic({ page: 2 });

// 2. Render page numbers
{Array.from({ length: pagination.pages }, (_, i) => (
  <button onClick={() => setPage(i + 1)}>
    {i + 1}
  </button>
))}

// 3. Khi click page → gọi API lại với page mới
```

---

### 5.8. Câu hỏi tổng hợp

**Q15: Em có gặp khó khăn gì khi làm chức năng này?**

**Trả lời:**
1. **Xử lý tiếng Việt:** Unicode NFD không xử lý được chữ "đ" → phải thêm `.replace(/đ/g, "d")`
2. **Phân quyền:** Cân nhắc giữa UX và security → User draft, admin duyệt
3. **Performance:** Ban đầu query tuần tự chậm → chuyển sang Promise.all()

**Q16: Em sẽ cải thiện gì trong tương lai?**

**Trả lời:**
1. **Rich text editor:** Thay markdown bằng Quill.js hoặc TinyMCE
2. **Image upload:** Upload ảnh lên Cloudinary thay vì nhập URL
3. **Notifications:** Thông báo cho admin khi có bài mới
4. **Analytics:** Đếm lượt xem, lượt like
5. **Comments:** Thêm chức năng bình luận
6. **SEO:** Meta tags, Open Graph cho social share

---

## 6. KIẾN THỨC BỔ SUNG

### 6.1. RESTful API Endpoints

| Method | Endpoint | Auth | Role | Mô tả |
|--------|----------|------|------|-------|
| GET | `/posts/public` | ❌ | Public | Danh sách bài published |
| GET | `/posts/slug/:slug` | ❌ | Public | Chi tiết bài theo slug |
| POST | `/posts` | ✅ | User | Tạo bài mới (draft) |
| GET | `/posts/my-posts` | ✅ | User | Bài viết của mình |
| PUT | `/posts/my-posts/:id` | ✅ | User | Sửa bài của mình |
| DELETE | `/posts/my-posts/:id` | ✅ | User | Xóa bài của mình |
| GET | `/posts` | ✅ | Admin | Tất cả bài viết |
| PUT | `/posts/:id/toggle-status` | ✅ | Admin | Duyệt/ẩn bài |

### 6.2. Database Schema

```javascript
const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  excerpt: { type: String },
  content: { type: String, required: true },
  coverImageUrl: { type: String },
  status: { type: String, enum: ['draft', 'published', 'hidden'], default: 'draft' },
  publishedAt: { type: Date },
  authorId: { type: ObjectId, ref: 'User' },
  tagIds: [{ type: ObjectId, ref: 'Tag' }]
}, { timestamps: true });

// Indexes
postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ title: 'text', excerpt: 'text', content: 'text' });
```

### 6.3. Flow Chart tổng quan

```
┌──────────────────────────────────────────────────────────┐
│                    PAWCARE POST SYSTEM                    │
└──────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
   ┌─────────┐        ┌─────────┐        ┌─────────┐
   │  View   │        │  View   │        │ Create  │
   │  List   │        │ Detail  │        │  Post   │
   └─────────┘        └─────────┘        └─────────┘
        │                   │                   │
        │                   │                   │
   Public API          Public API          Auth API
        │                   │                   │
        ▼                   ▼                   ▼
   getPublicPosts()    getBySlug()         create()
        │                   │                   │
        │                   │                   │
        └───────────────────┴───────────────────┘
                            │
                            ▼
                    ┌──────────────┐
                    │   MongoDB    │
                    │  posts coll. │
                    └──────────────┘
```

---

## 7. CHUẨN BỊ DEMO

### 7.1. Checklist trước khi demo

- [ ] Đảm bảo MongoDB đang chạy
- [ ] Backend server đang chạy (port 5000)
- [ ] Frontend server đang chạy (port 5173)
- [ ] Có sẵn data mẫu trong database
- [ ] Có tài khoản user và admin để test
- [ ] Postman collection đã chuẩn bị sẵn
- [ ] Screenshot các màn hình chính

### 7.2. Thứ tự demo đề xuất

1. **Mở trang Community** → Show danh sách bài viết
2. **Demo search** → Tìm kiếm "chó"
3. **Click vào 1 bài** → Xem chi tiết
4. **Scroll xuống** → Show markdown render, related posts
5. **Login as User** → Click "Tạo bài viết"
6. **Điền form** → Show validation, markdown preview
7. **Submit** → Show alert thành công
8. **Postman** → Demo API endpoints
9. **Show code** → Giải thích từng function

### 7.3. Tips khi trả lời

✅ **Tự tin nhưng khiêm tốn**  
✅ **Nói chậm, rõ ràng**  
✅ **Dùng thuật ngữ chính xác**  
✅ **Nếu không biết → Thành thật "Em chưa tìm hiểu sâu về phần này"**  
✅ **Show code + giải thích luồng**  
✅ **Nhấn mạnh điểm mạnh: Performance, Security, UX**  

---

## KẾT LUẬN

3 chức năng này thể hiện được:
- ✅ Kiến thức Backend: API, Authentication, Database
- ✅ Kiến thức Frontend: React, State management, API integration
- ✅ Tối ưu: Performance, Security, UX
- ✅ Best practices: RESTful API, Clean code, Error handling

**Chúc em demo thành công!** 🚀

---

**Tài liệu này được tạo cho mục đích demo học tập**  
**Ngày:** 20/01/2026
