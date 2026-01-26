# ISSUE: Implement Create Post Feature

## 📝 Title
```
Implement Create Post feature
```

## 📋 Description

```markdown
## 📋 Feature Description
Cho phép người dùng đã đăng nhập tạo bài viết mới. Bài viết của user thường sẽ là draft và cần admin duyệt trước khi publish công khai.

## 🎯 User Story
**As a** logged-in user  
**I want to** tạo và chia sẻ bài viết về kinh nghiệm chăm sóc thú cưng  
**So that** tôi có thể đóng góp kiến thức cho cộng đồng

## ✅ Acceptance Criteria

### Frontend
- [ ] Tạo component `CreatePostPage.jsx`
- [ ] Tạo component `UserPostForm.jsx` (reusable cho create & edit)
- [ ] Kiểm tra authentication:
  - Redirect về /login nếu chưa đăng nhập
  - Show alert "Vui lòng đăng nhập để tạo bài viết"
- [ ] Form bao gồm:
  - Title input (required)
  - Excerpt textarea (optional)
  - Content textarea (required, Markdown support)
  - Cover image URL input (optional)
  - Markdown preview (real-time)
  - Character counter
- [ ] Validation:
  - Title không được trống
  - Content không được trống
  - Title max 200 ký tự
- [ ] UI/UX:
  - Loading state khi submit
  - Disable submit button khi đang submit
  - Error messages rõ ràng
  - Success notification
- [ ] Sau khi tạo thành công:
  - Alert: "Bài viết đã được gửi! Sẽ được admin xem xét và phê duyệt"
  - Redirect về `/cong-dong`

### Backend
- [ ] Tạo endpoint `POST /api/posts`
- [ ] Middleware: `authenticate()` (required)
- [ ] Controller `create()` với logic:
  - Validate: title & content bắt buộc
  - Check slug trùng lặp
  - Generate slug từ title (xử lý tiếng Việt)
  - Xác định status:
    - Admin + request "published" → published
    - User → force draft (bảo mật)
  - Set authorId từ req.user._id (từ token)
  - Set publishedAt nếu status = "published"
  - Create post trong database
  - Populate author & tags
  - Return post mới tạo
- [ ] Response: 201 Created với post data

### Slug Generation (Tiếng Việt)
- [ ] Auto-generate từ title nếu không nhập
- [ ] Process:
  ```javascript
  "Cách Chăm Sóc Chó & Mèo"
  → toLowerCase()
  → normalize("NFD") // Tách dấu
  → replace dấu
  → replace /đ/g, "d"
  → replace ký tự đặc biệt → "-"
  → trim dấu - đầu/cuối
  = "cach-cham-soc-cho-meo"
  ```

### Security & Authorization
- [ ] User thường chỉ tạo được draft
- [ ] Admin có thể publish trực tiếp
- [ ] authorId lấy từ JWT token, không tin req.body
- [ ] Validate input để tránh XSS, injection

## 🔧 Technical Details

**API Endpoint:**
```
POST /api/posts
```

**Request:**
```http
POST /api/posts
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
    "_id": "65a1b2c3d4e5f6789012345",
    "title": "Cách chăm sóc chó con",
    "slug": "cach-cham-soc-cho-con",
    "excerpt": "Hướng dẫn chi tiết...",
    "content": "## Giới thiệu...",
    "coverImageUrl": "https://...",
    "status": "draft",
    "publishedAt": null,
    "authorId": {
      "_id": "507f...",
      "email": "user@example.com",
      "profile": { "fullName": "Nguyễn Văn A" }
    },
    "tagIds": [
      { "_id": "60a...", "name": "Chăm sóc", "slug": "cham-soc" }
    ],
    "createdAt": "2026-01-20T10:30:00Z",
    "updatedAt": "2026-01-20T10:30:00Z"
  }
}
```

**Error Response (400 - Validation):**
```json
{
  "message": "Tiêu đề và nội dung là bắt buộc"
}
```

**Error Response (400 - Slug exists):**
```json
{
  "message": "Slug đã tồn tại"
}
```

**Error Response (401 - Unauthorized):**
```json
{
  "error": "Token không hợp lệ"
}
```

## 📂 Files to Create/Modify

**Backend:**
- `backend/controllers/post.controller.js` - thêm `create()`
- `backend/routes/post.js` - thêm route `POST /`
- `backend/middlewares/auth.js` - sử dụng `authenticate()`

**Frontend:**
- `frontend/src/pages/CreatePostPage.jsx` - tạo mới
- `frontend/src/components/user/UserPostForm.jsx` - tạo mới
- `frontend/src/services/api.js` - thêm `postApi.create(data)`
- `frontend/src/App.jsx` - thêm route `/cong-dong/tao-bai-viet`

## 🎨 UI Components

### UserPostForm.jsx
```javascript
const [formData, setFormData] = useState({
  title: "",
  excerpt: "",
  content: "",
  coverImageUrl: ""
});

const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [showPreview, setShowPreview] = useState(false);

const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);
  
  try {
    // Validation
    if (!formData.title.trim()) {
      throw new Error("Vui lòng nhập tiêu đề");
    }
    if (!formData.content.trim()) {
      throw new Error("Vui lòng nhập nội dung");
    }
    
    // Call API
    await postApi.create(formData);
    
    // Success
    onSuccess();
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};
```

### Markdown Preview
```javascript
const [showPreview, setShowPreview] = useState(false);

<div className="flex gap-4">
  <button onClick={() => setShowPreview(false)}>
    ✍️ Edit
  </button>
  <button onClick={() => setShowPreview(true)}>
    👁️ Preview
  </button>
</div>

{showPreview ? (
  <div className="markdown-preview">
    {renderMarkdown(formData.content)}
  </div>
) : (
  <textarea
    value={formData.content}
    onChange={(e) => setFormData({...formData, content: e.target.value})}
  />
)}
```

## 🔧 Backend Controller Logic

```javascript
async create(req, res) {
  const { title, slug, excerpt, content, coverImageUrl, status, tagIds } = req.body;
  
  // 1. VALIDATE
  if (!title || !content) {
    return res.status(400).json({ message: "Tiêu đề và nội dung là bắt buộc" });
  }
  
  // 2. CHECK SLUG DUPLICATE
  if (slug) {
    const existingPost = await Post.findOne({ slug });
    if (existingPost) {
      return res.status(400).json({ message: "Slug đã tồn tại" });
    }
  }
  
  // 3. GENERATE SLUG (xử lý tiếng Việt)
  const autoSlug = slug || title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  
  // 4. PHÂN QUYỀN STATUS
  const postStatus = req.user.roles?.includes("admin") && status === "published"
    ? "published"
    : "draft";
  
  // 5. CREATE POST
  const postData = {
    title,
    slug: autoSlug,
    excerpt,
    content,
    coverImageUrl,
    status: postStatus,
    authorId: req.user._id,  // Từ token, KHÔNG tin req.body
    tagIds: tagIds || []
  };
  
  if (postData.status === "published") {
    postData.publishedAt = new Date();
  }
  
  const post = await Post.create(postData);
  
  // 6. POPULATE & RETURN
  const populatedPost = await Post.findById(post._id)
    .populate("authorId", "email profile")
    .populate("tagIds", "name slug");
  
  res.status(201).json({ post: populatedPost });
}
```

## ⚡ Performance Requirements
- Debounce cho markdown preview (300ms)
- Auto-save draft to localStorage (mỗi 30s)
- Lazy load markdown parser
- Optimize re-renders

## 🔒 Security Checklist
- ✅ Authentication required
- ✅ authorId từ token, không từ req.body
- ✅ User chỉ tạo draft (không tự publish)
- ✅ Validate & sanitize input
- ✅ XSS protection
- ✅ Rate limiting: 10 posts/hour/user

## 📝 Business Logic
- User thường tạo draft → cần admin duyệt
- Admin tạo bài → có thể publish trực tiếp
- Slug auto-generate từ title
- Slug phải unique
- publishedAt chỉ set khi status = "published"

## 🎯 User Flow
```
1. User click "Tạo bài viết" → Check login
2. Nếu chưa login → Redirect /login
3. Điền form (title, content, ...)
4. Preview markdown (optional)
5. Click "Đăng bài"
6. Frontend gửi POST /posts (+ Bearer token)
7. Backend:
   - Verify token
   - Validate data
   - Generate slug
   - Force status = "draft" (nếu user)
   - Create post
8. Response 201 + post data
9. Frontend alert success
10. Redirect /cong-dong
```

## 🔗 Related Issues
- Depends on: Authentication system (#XX)
- Depends on: View Post List (#YY)
- Related to: Edit Post (future)
- Related to: Admin Approve Post (future)

## 📝 Notes
- Route protected, cần authentication
- User chỉ tạo được draft
- Admin có thể publish trực tiếp
- Hỗ trợ Markdown format
- Auto-generate slug từ tiếng Việt
- Bài viết draft không hiển thị public
```

---

## 🎯 Các bước thực hiện

1. Copy Description ở trên
2. Tạo issue mới trên GitLab
3. Paste vào ô Description
4. Title: `Implement Create Post feature`
5. Submit issue
