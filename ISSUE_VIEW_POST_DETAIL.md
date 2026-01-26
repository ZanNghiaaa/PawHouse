# ISSUE: Implement View Post Detail Feature

## 📝 Title
```
Implement View Post Detail feature
```

## 📋 Description

```markdown
## 📋 Feature Description
Hiển thị toàn bộ nội dung chi tiết của một bài viết khi người dùng click vào từ danh sách. Sử dụng slug trong URL để SEO-friendly.

## 🎯 User Story
**As a** user/visitor  
**I want to** đọc toàn bộ nội dung bài viết chi tiết  
**So that** tôi có thể học hỏi đầy đủ thông tin về chủ đề quan tâm

## ✅ Acceptance Criteria

### Frontend
- [ ] Tạo component `PostDetailPage.jsx`
- [ ] URL format: `/cong-dong/:slug` (slug-based, SEO-friendly)
- [ ] Hiển thị đầy đủ:
  - Cover image (full width)
  - Title (H1)
  - Metadata: Tác giả, ngày đăng, thời gian đọc
  - Content (parse Markdown sang HTML)
  - Tags
  - Thông tin tác giả (avatar, tên, email)
- [ ] Reading progress bar (% scroll)
- [ ] Share buttons: Facebook, Twitter, Copy link
- [ ] Related posts (3 bài liên quan)
- [ ] Loading state khi fetch data
- [ ] Error state (404) nếu không tìm thấy bài viết
- [ ] Responsive design
- [ ] Back button về trang community

### Backend
- [ ] Tạo endpoint `GET /api/posts/slug/:slug`
- [ ] Controller `getBySlug()` với:
  - Tìm post theo slug
  - Populate authorId (email, profile)
  - Populate tagIds (name, slug)
  - Kiểm tra status = "published" (public route)
  - Trả về 404 nếu không tìm thấy
- [ ] Route public, không cần authentication

### Content Rendering
- [ ] Parse Markdown content:
  - Headings: #, ##, ###
  - Lists: -, *, 1.
  - Bold: **text**
  - Italic: *text*
  - Code: `code`
  - Links
  - Images
- [ ] Syntax highlighting cho code blocks
- [ ] Responsive images

## 🔧 Technical Details

**API Endpoint:**
```
GET /api/posts/slug/cach-cham-soc-cho-con
```

**Request:**
```http
GET /api/posts/slug/cach-cham-soc-cho-con
```

**Response:**
```json
{
  "post": {
    "_id": "65a1b2c3d4e5f6789012345",
    "title": "Cách chăm sóc chó con",
    "slug": "cach-cham-soc-cho-con",
    "excerpt": "Hướng dẫn chi tiết...",
    "content": "## Giới thiệu\n\nChó con cần...",
    "coverImageUrl": "https://cloudinary.com/...",
    "status": "published",
    "publishedAt": "2026-01-20T10:00:00Z",
    "authorId": {
      "_id": "507f...",
      "email": "user@example.com",
      "profile": {
        "fullName": "Nguyễn Văn A",
        "avatar": "https://..."
      }
    },
    "tagIds": [
      {
        "_id": "60a...",
        "name": "Chăm sóc",
        "slug": "cham-soc"
      }
    ],
    "createdAt": "2026-01-20T10:00:00Z",
    "updatedAt": "2026-01-20T10:00:00Z"
  }
}
```

**Error Response (404):**
```json
{
  "message": "Không tìm thấy bài viết"
}
```

## 📂 Files to Create/Modify

**Backend:**
- `backend/controllers/post.controller.js` - thêm `getBySlug()`
- `backend/routes/post.js` - thêm route `GET /slug/:slug`

**Frontend:**
- `frontend/src/pages/PostDetailPage.jsx` - tạo mới
- `frontend/src/services/api.js` - thêm `postApi.getBySlug(slug)`
- `frontend/src/App.jsx` - thêm route `/cong-dong/:slug`

## 🎨 UI Components

### Reading Progress Bar
```javascript
useEffect(() => {
  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    setReadingProgress(Math.min(progress, 100));
  };
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
}, []);
```

### Markdown Parser
```javascript
const renderMarkdown = (content) => {
  return content.split('\n').map((line, i) => {
    if (line.startsWith('### ')) return <h3>{line.substring(4)}</h3>;
    if (line.startsWith('## ')) return <h2>{line.substring(3)}</h2>;
    if (line.startsWith('# ')) return <h1>{line.substring(2)}</h1>;
    if (line.startsWith('- ')) return <li>{line.substring(2)}</li>;
    
    let processed = line
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>');
    
    return <p dangerouslySetInnerHTML={{ __html: processed }} />;
  });
};
```

### Share Functions
```javascript
const shareToFacebook = () => {
  window.open(
    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
    '_blank'
  );
};

const shareToTwitter = () => {
  window.open(
    `https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(post.title)}`,
    '_blank'
  );
};

const copyToClipboard = () => {
  navigator.clipboard.writeText(window.location.href);
  alert('Đã sao chép link bài viết!');
};
```

## ⚡ Performance Requirements
- Lazy load images
- Code splitting cho Markdown parser
- Prefetch related posts
- Cache bài viết đã xem (localStorage)

## 🔒 Security
- Sanitize HTML từ Markdown để tránh XSS
- Validate slug format
- Rate limiting cho API

## 🎯 SEO Requirements
- Meta tags: title, description
- Open Graph tags cho social share
- Schema.org markup cho Article
- Canonical URL

## 🔗 Related Issues
- Depends on: View Post List (#XX)
- Related to: Create Post (#YY)

## 📝 Notes
- Route public, không cần authentication
- Chỉ hiển thị bài viết có status = "published"
- Slug phải unique trong database
- Hỗ trợ tiếng Việt trong slug
```

---

## 🎯 Các bước thực hiện

1. Copy Description ở trên
2. Tạo issue mới trên GitLab
3. Paste vào ô Description
4. Title: `Implement View Post Detail feature`
5. Submit issue
