# ✅ CHECKLIST PUSH CODE CHUẨN SCRUM

## 📝 THÔNG TIN CẦN CHUẨN BỊ

**Chức năng đang làm:** _________________________________

**Số Issue:** #_____

**Iteration:** iter_____ (ví dụ: iter1, iter2)

**Type commit:** 
- [ ] feat (thêm chức năng mới)
- [ ] fix (sửa lỗi)
- [ ] chore (cấu hình)
- [ ] refactor (tái cấu trúc)
- [ ] docs (tài liệu)

**Scope:** _____________ (ví dụ: product, cart, login, order)

**Mô tả ngắn (tiếng Anh):** _________________________________

---

## 🔍 KIỂM TRA TRƯỚC KHI LÀM

- [ ] Đã có Issue trên GitLab với số #_____
- [ ] Issue có assignee (người được phân công)
- [ ] Đã đọc kỹ yêu cầu trong Issue

---

## 1️⃣ TẠO BRANCH (Nếu chưa có)

```bash
# Tạo branch mới theo chuẩn
git checkout -b iter___/feature-___________
```

**Ví dụ:**
```bash
git checkout -b iter1/feature-product-management
git checkout -b iter1/feature-order-list
```

- [ ] Đã tạo branch đúng chuẩn: `iter{số}/feature-{tên}`
- [ ] Kiểm tra: `git branch` thấy dấu * ở branch vừa tạo

---

## 2️⃣ CODE CHỨC NĂNG

- [ ] Đã hoàn thành code
- [ ] Đã test chức năng hoạt động
- [ ] Code không có lỗi syntax
- [ ] Frontend và Backend đều chạy được

---

## 3️⃣ COMMIT CODE

### Kiểm tra file thay đổi:
```bash
git status
```

- [ ] Đã xem danh sách file thay đổi
- [ ] Xác nhận các file cần commit

### Add file vào staging:
```bash
git add .
```

### Viết commit message chuẩn:

**CẤU TRÚC:** `type(scope): short description (#issue-number)`

**Commit message của tôi:**
```
______(______): _________________________________ (#_____)
 type   scope          mô tả ngắn bằng tiếng Anh      số issue
```

**Ví dụ:**
```
feat(product): add price and stock management (#15)
fix(cart): resolve product_id reference issue (#22)
chore(config): update vite proxy for product-service (#18)
```

### Thực hiện commit:
```bash
git commit -m "______(______): _________________________________ (#_____)"
```

- [ ] Commit message viết bằng tiếng Anh
- [ ] Có đúng type (feat, fix, chore...)
- [ ] Có scope trong ngoặc ()
- [ ] Có số issue (#...)
- [ ] Mô tả ngắn gọn, rõ ràng

---

## 4️⃣ PUSH CODE LÊN GITLAB

```bash
git push origin iter___/feature-___________
```

- [ ] Push thành công không có lỗi
- [ ] Thấy link tạo Merge Request trên terminal

---

## 5️⃣ TẠO MERGE REQUEST

### Vào GitLab:
1. Mở trình duyệt
2. Vào Repository → Merge Requests
3. Click "New merge request"

### TITLE:
```
Iter___ Feature ________________
```

**Ví dụ:** `Iter1 Feature Product Management`

- [ ] Title đúng format: `Iter{số} Feature {Tên chức năng}`

### DESCRIPTION:

```markdown
## Related Issue
Closes #_____

## Description
[Mô tả chức năng bằng tiếng Anh]

## What has been done 
- [Điểm 1 đã làm]
- [Điểm 2 đã làm]
- [Điểm 3 đã làm]

## How to test
1. [Bước 1]
2. [Bước 2]
3. [Bước 3]

## Notes
[Ghi chú thêm nếu có]
```

**Template cho chức năng của tôi:**
```markdown
## Related Issue
Closes #_____

## Description


## What has been done 
- 
- 
- 

## How to test
1. 
2. 
3. 

## Notes

```

- [ ] Có "Closes #số-issue"
- [ ] Mô tả đầy đủ những gì đã làm
- [ ] Có hướng dẫn test

### Chọn Reviewer & Assignee:
- [ ] Assign cho người review (team leader/bạn cùng nhóm)
- [ ] Set milestone nếu có

### Submit:
- [ ] Click "Create merge request"

---

## 6️⃣ KIỂM TRA SAU KHI PUSH

### Trên GitLab Repository:

1. **Branches:**
   - [ ] Vào Repository → Branches
   - [ ] Thấy branch: `iter___/feature-___________`

2. **Commits:**
   - [ ] Vào branch → Commits
   - [ ] Thấy commit message đúng chuẩn
   - [ ] Click vào commit → thấy link đến Issue

3. **Merge Request:**
   - [ ] Có Merge Request mới
   - [ ] Title đúng format
   - [ ] Description đầy đủ
   - [ ] Link đến Issue đúng

---

## 7️⃣ THÔNG BÁO TEAM

- [ ] Thông báo trên group chat đã tạo MR
- [ ] Tag reviewer để review code
- [ ] Gửi link Merge Request

**Message mẫu:**
```
@reviewer Mình đã tạo MR cho [tên chức năng] 
Link: [link-merge-request]
Issue: #___
```

---

## ⚠️ LƯU Ý QUAN TRỌNG

❌ **KHÔNG BAO GIỜ:**
- Commit message: "update", "done", "fix bug", "test"
- Push trực tiếp vào `main` hoặc `develop`
- Tạo Merge Request không có description
- Quên link issue (#số)

✅ **LUÔN LUÔN:**
- Viết commit message bằng tiếng Anh
- Dùng đúng type (feat, fix, chore...)
- Link với issue (#số)
- Test kỹ trước khi push
- Viết description đầy đủ trong MR

---

## 📌 QUICK REFERENCE

### Commit Types:
- `feat` - Thêm chức năng mới
- `fix` - Sửa lỗi
- `chore` - Cấu hình, setup
- `refactor` - Tái cấu trúc code
- `docs` - Tài liệu
- `style` - Format, CSS
- `test` - Thêm test
- `perf` - Cải thiện performance

### Branch Format:
```
iter{số}/feature-{tên-chức-năng-viết-thường-có-dấu-gạch}
```

### Commit Format:
```
type(scope): description (#issue)
```

### Merge Request Title:
```
Iter{số} Feature {Tên Chức Năng Viết Hoa}
```

---

## 🎯 CHECKLIST TỔNG KẾT

Trước khi kết thúc, kiểm tra lại:

- [ ] ✅ Branch đúng format `iter{số}/feature-{tên}`
- [ ] ✅ Commit message đúng chuẩn quốc tế
- [ ] ✅ Có link issue trong commit (#số)
- [ ] ✅ Push đúng branch
- [ ] ✅ Merge Request có title và description đầy đủ
- [ ] ✅ Merge Request link đúng issue
- [ ] ✅ Đã thông báo team

**🎉 HOÀN THÀNH! Code của bạn đã được push theo đúng quy chuẩn Scrum!**
