# UC_8.4 Edit Post

## Basic Information
**UC ID and Name:** UC_8.4 Edit Post

**Created By:** Nguyễn Văn Nghĩa

**Date Created:** 02/02/2026

**Primary Actor:** Admin, User

**Secondary Actors:** -

**Trigger:** User clicks "Chỉnh sửa" button on their own post or Admin clicks edit on any post. Can also navigate to /chinh-sua-bai-viet/:postId URL.

**Description:** 
As a Registered User, I want to edit my existing posts to update information, correct mistakes, or add new content. As an Admin, I want to edit any post in the system for content moderation or quality improvement purposes.

## Conditions

### Preconditions:
- User must be logged in (has valid JWT token in localStorage).
- User has customer or admin role.
- Post must exist in database.
- User must be the post author OR have admin role.
- Post edit page is accessible.
- Post data is loaded successfully.

### Postconditions:
- Post is updated in database with new information.
- If edited by regular user: Post status changes to "draft" (requires re-approval).
- If edited by admin: Post retains current status or can be changed to "published".
- Post's updatedAt timestamp is updated.
- User is redirected to appropriate page with success message.
- Edit history is tracked (optional).

## Flow of Events

### Normal Flow:
1. User clicks edit button on a post and system verifies the login token and post ownership.
2. System loads existing post data and displays it in the edit form (title, content, excerpt, coverImage, tags, etc.).
3. User modifies the post fields and system validates changes in real-time.
4. User submits the updated form and system sends a PUT/PATCH request to backend.
5. Backend authenticates user and validates authorization (author or admin).
6. Backend validates updated post data (title, content, slug uniqueness if changed).
7. Backend determines post status based on user role and current post status.
8. Backend updates the post in database with new data and timestamp.
9. System returns success response and redirects user to appropriate page.
10. System displays success notification.

### Alternative Flows:

**A1 (Step 7 – Admin Edits Post)**
- User has Admin role.
- System allows admin to maintain post's published status or manually change status.
- Post remains visible on Community page if status is "published".
- Admin can edit without requiring re-approval.

**A2 (Step 7 – Regular User Edits Published Post)**
- User is the post author and has Regular User role.
- Post currently has "published" status.
- System changes post status back to "draft" (requires admin re-approval).
- System hides post from Community page until re-approved.
- System displays message: "Bài viết của bạn đã được lưu và đang chờ phê duyệt lại".

**A3 (Step 7 – Regular User Edits Draft Post)**
- User is the post author and has Regular User role.
- Post currently has "draft" status (never published or already pending).
- System keeps post status as "draft".
- Post remains in user's "My Posts" section only.

**A4 (Step 3 – User Cancels Edit)**
- User clicks "Hủy" button or navigates away from edit page.
- System prompts confirmation: "Bạn có chắc muốn hủy thay đổi?".
- If confirmed, system discards changes and redirects to previous page.
- If not confirmed, user stays on edit page.

**A5 (Step 3 – User Previews Changes)**
- User clicks "Xem trước" button.
- System displays post preview with updated content in modal or new tab.
- User returns to edit form to continue editing or submit.

### Exceptions:

**E1 (Step 1 – Authentication Error)**
- User is not logged in or session/token is invalid.
- System displays: "Vui lòng đăng nhập để tiếp tục".
- System redirects User to Login page.

**E2 (Step 1 – Authorization Error)**
- User is logged in but is not the post author and not an admin.
- System displays: "Bạn không có quyền chỉnh sửa bài viết này".
- System redirects to Community page or previous page.
- HTTP 403 Forbidden returned.

**E3 (Step 2 – Post Not Found)**
- Post ID does not exist in database or post was deleted.
- System displays: "Bài viết không tồn tại hoặc đã bị xóa".
- System redirects to Community page.
- HTTP 404 Not Found returned.

**E4 (Step 4 / Step 6 – Validation Error)**
- Required fields are empty (title, content).
- Slug already exists (if changed and conflicts with another post).
- System returns HTTP 400 Bad Request.
- System displays specific validation error messages on form fields.
- User can correct errors and resubmit.

**E5 (Step 4 / Step 5 – Network / Server Error)**
- Network connection fails during submission.
- Backend server error or database connection error occurs.
- System logs error details for debugging.
- System displays: "Có lỗi xảy ra, vui lòng thử lại sau".
- User can retry submission.

## Additional Information

### Priority:
High

### Frequency of Use:
Frequent

### Business Rules:
- **BR-8.4.1:** Regular users cannot edit posts created by other users.
- **BR-8.4.2:** Admins can edit any post in the system.
- **BR-8.4.3:** When a regular user edits a published post, it must revert to draft status for re-approval.
- **BR-8.4.4:** Admin edits to published posts do not require re-approval.
- **BR-8.4.5:** Post slug must remain unique across all posts if changed.
- **BR-8.4.6:** Original author ID (authorId) cannot be changed.
- **BR-8.4.7:** updatedAt timestamp must be updated on every successful edit.
- **BR-8.4.8:** Edit history may be tracked for auditing purposes (optional enhancement).

### Other Information:
- Edit form pre-populates with existing post data (title, content, excerpt, coverImage URL, tags).
- Markdown editor should preserve formatting during edit.
- Cover image can be changed or removed.
- Tags can be added, removed, or modified.
- Slug should auto-regenerate if title changes (with uniqueness check).
- System may implement auto-save drafts feature (optional).
- Related Use Cases: UC_8.3 Create Post, UC_8.5 Delete Post, UC_8.6 View Post, UC_8.7 Admin Approve Post.

### Assumptions:
- Database and backend API are operational and accessible.
- Authentication system and JWT tokens are functioning correctly.
- User has stable internet connection.
- Frontend form validation is implemented and working.
- Post data can be loaded successfully from backend.
- Concurrent edit conflicts are handled (last-write-wins or optimistic locking).
