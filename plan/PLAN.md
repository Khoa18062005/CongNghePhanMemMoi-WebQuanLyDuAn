# PLAN — Kế Hoạch Triển Khai & Phân Công Tickets (Nhóm 3 Người)

> Bám sát `SPEC.md`, `API_CONTRACT.md` và 10 bước triển khai trong `document/BT_TRIENKHAI.pdf`.

---

## 1. Chiến lược Git & Quy ước làm việc

- **Nhánh chính**:
  - `main`: mã nguồn ổn định, nối tự động với Render & Vercel.
  - `client`: nhánh làm việc của **TV1** (chỉ sửa trong `source/client/`).
  - `server`: nhánh làm việc của **TV2** (chỉ sửa trong `source/server/`).
- **Quy ước commit (Conventional Commits)**:
  - `feat(client): ...`, `feat(server): ...`, `fix(...): ...`, `docs: ...`, `chore: ...`
- **Bảo mật bắt buộc**:
  - Không bao giờ commit file `.env` hay chuỗi `MONGODB_URI` thật.
  - Chỉ commit `.env.example` chứa tên biến mẫu.

---

## 2. Danh sách Tickets theo Thành Viên

### TV3 — Dựng Codebase, Hạ tầng & Deploy

- [x] **T3.1 — Đặc tả & Contract**: Hoàn thiện `SPEC.md`, `API_CONTRACT.md`, `ADR.md`, `PLAN.md`.
- [x] **T3.2 — Khung Codebase**: Tạo `AGENTS.md`, `PROGRESS.md`, `README.md`, khung `source/server/` và `source/client/` chạy được kèm chú thích `TODO`.
- [ ] **T3.3 — MongoDB Atlas & GitHub**:
  - Tạo Cluster MongoDB Atlas, Database User, bật Network Access (`0.0.0.0/0` cho Render).
  - Tạo repo GitHub, push khung codebase lên `main`, tạo 2 nhánh `client` và `server`.
- [ ] **T3.4 — Merge & Deploy Backend lên Render**:
  - Merge nhánh `server` vào `main`.
  - Tạo Web Service trên Render (Root Directory: `server`, Build Command: `npm install`, Start Command: `npm start`).
  - Cấu hình env: `MONGODB_URI`, `CLIENT_URL` (cập nhật sau khi có link Vercel).
  - Xác nhận `GET /api/health` trả `200 OK` và `database: "connected"`.
- [ ] **T3.5 — Merge & Deploy Frontend lên Vercel**:
  - Merge nhánh `client` vào `main`.
  - Import repo trên Vercel (Root Directory: `client`, Framework: Vite).
  - Cấu hình env: `VITE_API_URL=https://<render-app>.onrender.com/api`.
  - Cập nhật lại `CLIENT_URL` trên Render trỏ đúng domain Vercel để không bị lỗi CORS.
- [ ] **T3.6 — Kiểm thử toàn hệ thống (Bước 10)**: Chạy hết checklist ở mục 3 bên dưới trên bản deploy thật.

---

### TV2 — Full Server (`source/server/`)

> Làm trên nhánh `server`, chỉ chỉnh sửa trong `source/server/`.

- [ ] **T2.1 — Hoàn thiện Model `Task` (`src/models/Task.js`)**:
  - Khai báo đủ 7 trường, validation, `toJSON` chuyển `_id` → `id`, tính `isOverdue`, khai báo 3 index theo `API_CONTRACT.md`.
- [ ] **T2.2 — Hoàn thiện Error Middleware (`src/middlewares/error.middleware.js`)**:
  - Xử lý `CastError` (400), `ValidationError` (400), lỗi custom có `statusCode`, lỗi mặc định (500) theo format `{ success: false, message, errors }`.
- [ ] **T2.3 — API Tạo & Lấy danh sách (`POST /api/tasks`, `GET /api/tasks`)**:
  - Validate `title`, `deadline`, `priority`; trả `201 Created`.
  - Hỗ trợ `filter` (`all`, `completed`, `incomplete`, `high`, `overdue`) + `search` theo `title` (không phân biệt hoa/thường), sắp xếp `createdAt: -1`.
- [ ] **T2.4 — API Thống kê (`GET /api/tasks/stats`)**:
  - Trả `{ total, completed, incomplete, overdue }` khớp định nghĩa trong `API_CONTRACT.md`.
- [ ] **T2.5 — API Cập nhật, Toggle & Xóa (`PUT /:id`, `PATCH /:id/toggle`, `DELETE /:id`)**:
  - `PUT` chỉ cho sửa `title`, `description`, `deadline`, `priority`.
  - `PATCH /toggle` đảo `isCompleted`.
  - `DELETE` xóa khỏi MongoDB và trả `{ id }`.
- [ ] **T2.6 — Kiểm thử API**: Test đủ happy path & error path (`400`, `404`) bằng Postman/Thunder Client rồi mở PR merge vào `main`.

---

### TV1 — Full Client (`source/client/`)

> Làm trên nhánh `client`, chỉ chỉnh sửa trong `source/client/`.

- [ ] **T1.1 — Lớp gọi API & Helpers (`src/api/taskApi.js`, `src/utils/taskHelpers.js`)**:
  - Hoàn thiện 6 hàm gọi API bằng `fetch` đọc `import.meta.env.VITE_API_URL`.
  - Hoàn thiện helper format ngày giờ (`Intl.DateTimeFormat`), chuyển đổi `datetime-local`, màu badge ưu tiên.
- [ ] **T1.2 — Layout tổng thể (`Sidebar.jsx`, `Header.jsx`, `App.jsx`)**:
  - Dựng bố cục tham khảo Atlas – My Tasks (responsive), ô tìm kiếm theo tên, nút chuyển đổi chế độ **List / Board**, nút **Tạo công việc mới**.
- [ ] **T1.3 — Khu vực Thống kê & Bộ lọc (`StatsBar.jsx`, `FilterBar.jsx`)**:
  - Hiển thị 4 thẻ số liệu từ `/api/tasks/stats`.
  - Bộ lọc 5 chế độ đồng bộ với Sidebar và gọi `GET /api/tasks?filter=...&search=...`.
- [ ] **T1.4 — Hiển thị Danh sách & Board 3 cột (`TaskList.jsx`, `TaskCard.jsx`)**:
  - Hiển thị đầy đủ: tên, mô tả tóm tắt, ngày tạo, hạn hoàn thành, badge `Low/Medium/High`, trạng thái (nổi bật thẻ quá hạn).
  - Hỗ trợ chế độ xem List và Board 3 cột suy ra (*Chưa hoàn thành* / *Quá hạn* / *Đã hoàn thành*).
- [ ] **T1.5 — Form Thêm & Cập nhật (`TaskFormModal.jsx`)**:
  - Modal dùng chung cho Thêm mới và Chỉnh sửa; validate dữ liệu trước khi gửi và hiển thị lỗi nếu API trả `400`.
- [ ] **T1.6 — Xóa có xác nhận & Toggle hoàn thành (`DeleteModal.jsx`, `TaskCard.jsx`)**:
  - Hộp thoại xác nhận trước khi xóa; checkbox/nút toggle hoàn thành ↔ chưa hoàn thành.
  - Cập nhật đồng bộ cả danh sách + thống kê và hiển thị thông báo kết quả sau mỗi thao tác.

---

## 3. Checklist Kiểm Thử Toàn Hệ Thống (Bước 10 — Trước khi nộp)

- [ ] **F1 (Thêm)**: Thêm mới công việc thành công → xuất hiện trong danh sách, tải lại trang (`F5`) vẫn còn dữ liệu từ MongoDB Atlas.
- [ ] **F1 (Validate)**: Bỏ trống tên công việc hoặc ngày hết hạn → báo lỗi rõ ràng, không gửi/không lưu dữ liệu lỗi.
- [ ] **F2 (Hiển thị)**: Đủ tên, ngày tạo, hạn hoàn thành, mức ưu tiên, trạng thái; chuyển qua lại giữa List và Board 3 cột hoạt động đúng.
- [ ] **F3 (Cập nhật)**: Sửa tên, mô tả, hạn hoàn thành, mức ưu tiên → lưu thành công và cập nhật đúng sau khi `F5`.
- [ ] **F4 (Xóa)**: Bấm xóa hiện hộp thoại xác nhận → bấm Hủy không xóa, bấm Xác nhận xóa khỏi DB và giảm số thống kê.
- [ ] **F5 (Hoàn thành)**: Tick hoàn thành → chuyển trạng thái; bỏ tick → quay lại chưa hoàn thành. Công việc quá hạn khi đánh dấu hoàn thành không còn nằm trong mục Quá hạn.
- [ ] **F6 (Lọc & Tìm kiếm)**: Kiểm tra đủ 5 bộ lọc (*Tất cả*, *Đã hoàn thành*, *Chưa hoàn thành*, *Ưu tiên cao*, *Quá hạn*) và ô tìm kiếm theo tên.
- [ ] **F7 (Thống kê)**: 4 con số Tổng / Hoàn thành / Chưa hoàn thành / Quá hạn khớp 100% với dữ liệu thực tế.
- [ ] **Triển khai**: Không có lỗi CORS trên Console; Frontend Vercel gọi đúng Backend Render; không lộ file `.env` trên GitHub.
