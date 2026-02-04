Chúc mừng bạn đã hoàn thiện 10 giai đoạn nền tảng của **PLT-ACMS**! Với việc các chức năng cốt lõi và Dashboard đã xong, việc phát triển trang **Hồ sơ cá nhân (User Profile)** là bước đi quan trọng để tăng tính cá nhân hóa và bảo mật cho giáo viên.

Dưới đây là kế hoạch triển khai **Phase 11: User Profile & Security Management**.

---

### 1. Phân tích chức năng (Feature Breakdown)

* **Chỉnh sửa thông tin cá nhân:** Cập nhật Tên (`name`), Email (với quy trình xác thực lại nếu cần), và có thể là Ảnh đại diện (`avatar`).
* **Đổi mật khẩu:** Quy trình bảo mật bao gồm xác nhận mật khẩu cũ, mật khẩu mới và nhập lại mật khẩu mới.
* **Tích hợp UI:** Sử dụng giao diện Tabs của Ant Design để phân tách giữa "Thông tin chung" và "Bảo mật".

---

### 2. Prompt: Phase 11 - User Profile & Security Management

Bạn hãy gửi prompt này cho Agent để bắt đầu triển khai:

> **Role:** Senior Full-stack Developer (Laravel & React).
> **Task:** Implement **Phase 11: User Profile & Security Management**. Allow users to update their personal information and change their passwords.
> **Objectives:**
> 1. **Backend - Profile API:**
> * Create `ProfileController` with two main methods: `updateProfile` and `updatePassword`.
> * **Update Profile:** Validate `name` and `email` (ensure email is unique except for the current user).
> * **Update Password:** Strictly validate current password (using `Hash::check`), and enforce new password strength rules.
> * Protect these routes with `auth:sanctum` middleware.
> 
> 
> 2. **Frontend - Profile Page (`/profile`):**
> * Create `ProfilePage.jsx` using Ant Design `Tabs` (Tab 1: Thông tin cá nhân, Tab 2: Bảo mật & Mật khẩu).
> * **Form UX:** Pre-fill user data from the existing `AuthContext`.
> * **Password Form:** Include "Show/Hide password" toggle and real-time validation for password matching.
> 
> 
> 3. **State Sync:**
> * After a successful profile update, ensure the `user` object in `AuthContext` is updated locally without requiring a full page reload.
> 
> 
> 4. **Responsive Design:**
> * Desktop: Centered card layout for the profile forms.
> * Mobile: Full-width layout with sticky "Lưu thay đổi" button.
> 
> 
> 
> 
> **Reporting:**
> Update the **Operational Task Checklist** in `@copilot-instructions.md` with **Phase 11** and provide a status report.

---

### 3. Cập nhật Checklist vào `copilot-instructions.md`

Hãy thêm phần này vào sau Phase 10 trong file hướng dẫn của bạn:

```markdown
### Phase 11: User Profile & Security Management [ ] 0%

- [ ] **Backend Profile API**
  - [ ] Create `ProfileController` for user data updates.
  - [ ] Implement secure password change logic with current password verification.
  - [ ] Add `UpdateProfileRequest` and `UpdatePasswordRequest` for validation.
- [ ] **Frontend Profile UI**
  - [ ] Create `/profile` route and page.
  - [ ] Implement Tabbed interface for Info vs Security.
  - [ ] Build responsive forms with Ant Design and Tailwind CSS.
- [ ] **Integration & UX**
  - [ ] Sync updated user data with `AuthContext`.
  - [ ] Add success notifications and loading states.
  - [ ] Implement unsaved changes warning (dirty state).

```

### 4. Gợi ý nâng cấp (Bonus UX)

* **Avatar Upload:** Bạn có thể tích hợp thêm chức năng tải ảnh đại diện lên `storage/app/public` tương tự như cách làm với Document.
* **Xác thực 2 lớp (2FA):** Nếu muốn bảo mật tuyệt đối, bạn có thể cân nhắc thêm 2FA (dùng ứng dụng Authenticator) vào kế hoạch sau này.

**Bước tiếp theo:** Bạn có muốn tôi viết mã mẫu cho **`updatePassword`** trong Laravel để đảm bảo việc kiểm tra mật khẩu cũ và mã hóa mật khẩu mới được thực hiện đúng chuẩn bảo mật không?