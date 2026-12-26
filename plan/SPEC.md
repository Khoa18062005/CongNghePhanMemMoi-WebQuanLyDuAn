# SPEC — Ứng dụng Quản Lý Công Việc (Todo App)

> Tài liệu đặc tả chính thức cho **Buổi 15** (tổng hợp từ `document/BT_TRIENKHAI.pdf` và các quyết định đã chốt trong bước `grill-me`).

---

## 1. Mục tiêu sản phẩm

Xây dựng ứng dụng **Todo App** trên nền tảng Web giúp nhân viên quản lý công việc được giao: tạo mới, cập nhật nội dung, gán mức độ ưu tiên, theo dõi hạn hoàn thành, lọc/tìm kiếm, đánh dấu hoàn thành và xem thống kê trực quan.

---

## 2. Mô hình dữ liệu (`Task`)

Giữ chính xác **7 thuộc tính** theo yêu cầu đề bài:

| Thuộc tính | Kiểu dữ liệu (MongoDB / JSON) | Bắt buộc | Mặc định | Mô tả & Ràng buộc |
| --- | --- | --- | --- | --- |
| `id` (`_id`) | `ObjectId` → `String` trong JSON | Tự sinh | — | Mã công việc duy nhất |
| `title` | `String` | Có | — | Tên công việc, `trim()`, 1–150 ký tự |
| `description` | `String` | Không | `""` | Nội dung chi tiết, `trim()`, tối đa 2000 ký tự |
| `createdAt` | `Date` (ISO 8601) | Tự sinh | Thời điểm tạo | Ngày tạo (server tự sinh, không cho client sửa) |
| `deadline` | `Date` (ISO 8601) | Có | — | Hạn hoàn thành gồm **ngày + giờ** hợp lệ |
| `priority` | `String` (Enum) | Có | `"Medium"` | Chỉ nhận `"Low"`, `"Medium"`, `"High"` |
| `isCompleted` | `Boolean` | Có | `false` | Trạng thái hoàn thành (`true` / `false`) |

---

## 3. Quy tắc nghiệp vụ & Edge Cases

1. **Định nghĩa Quá hạn (`isOverdue`)**:
   - Một công việc được tính là **quá hạn** khi và chỉ khi:
     `isCompleted === false` **VÀ** `deadline < thời điểm hiện tại (now)`.
   - Công việc đã hoàn thành (`isCompleted === true`) **không** tính là quá hạn dù `deadline` ở quá khứ.
   - Dữ liệu `deadline` lưu dưới dạng UTC ISO 8601 trong MongoDB; trình duyệt hiển thị theo múi giờ địa phương của người dùng.

2. **Kiểm tra dữ liệu đầu vào (Validation)**:
   - `title` không được rỗng hoặc chỉ chứa khoảng trắng.
   - `deadline` phải là giá trị ngày giờ hợp lệ (parse được thành `Date`). Cho phép chỉnh sửa hoặc tạo công việc với mọi mốc ngày giờ hợp lệ để thuận tiện kiểm thử trường hợp quá hạn.
   - `priority` ngoài 3 giá trị `Low`, `Medium`, `High` bị từ chối với HTTP `400`.
   - `id` không đúng định dạng MongoDB ObjectId bị từ chối với HTTP `400`; không tìm thấy trả HTTP `404`.

3. **Xóa công việc**:
   - Phải hiển thị **hộp thoại xác nhận** (Modal) trước khi gửi yêu cầu `DELETE` tới Backend.

4. **Chuyển trạng thái hoàn thành**:
   - Cho phép chuyển 2 chiều: `false` → `true` (đánh dấu hoàn thành) và `true` → `false` (chuyển lại chưa hoàn thành).
   - Sau mọi thao tác Thêm / Sửa / Xóa / Chuyển trạng thái, cả **danh sách công việc** và **khu vực thống kê** phải cập nhật đồng bộ.

---

## 4. Yêu cầu chức năng

| Mã | Chức năng | Yêu cầu chi tiết |
| --- | --- | --- |
| **F1** | Thêm công việc | Nhập `title`, `description`, `deadline` (ngày + giờ), `priority`. Validate client + server, lưu vào MongoDB. |
| **F2** | Hiển thị danh sách | Hiển thị `title`, `createdAt`, `deadline`, badge `priority`, trạng thái (`Hoàn thành` / `Chưa hoàn thành` / `Quá hạn`). Hỗ trợ chuyển đổi giữa chế độ **Danh sách (List)** và **Board 3 cột suy ra** (*Chưa hoàn thành*, *Quá hạn*, *Đã hoàn thành*). |
| **F3** | Cập nhật công việc | Mở modal điền sẵn dữ liệu cũ; cho phép sửa `title`, `description`, `deadline`, `priority`. |
| **F4** | Xóa công việc | Chọn công việc → mở modal xác nhận → xóa khỏi MongoDB. |
| **F5** | Đánh dấu hoàn thành | Checkbox/nút chuyển trạng thái 2 chiều `isCompleted` (`true` ↔ `false`). |
| **F6** | Lọc & Tìm kiếm | Lọc tại Backend theo 5 chế độ: **Tất cả** (`all`), **Đã hoàn thành** (`completed`), **Chưa hoàn thành** (`incomplete`), **Ưu tiên cao** (`high`), **Quá hạn** (`overdue`); kết hợp ô **tìm kiếm theo tên** (`search`). |
| **F7** | Thống kê công việc | Lấy từ Backend và hiển thị 4 chỉ số: **Tổng số công việc**, **Đã hoàn thành**, **Chưa hoàn thành**, **Quá hạn**. |

---

## 5. Yêu cầu giao diện (UI)

- Lấy cảm hứng từ bố cục mẫu **Atlas – My Tasks** trong đề bài (gọn, hiện đại, rõ phân cấp thông tin):
  - **Sidebar trái**: thương hiệu ứng dụng + điều hướng nhanh các bộ lọc (Tất cả, Chưa hoàn thành, Đã hoàn thành, Ưu tiên cao, Quá hạn).
  - **Header**: tiêu đề trang, ô tìm kiếm theo tên, nút chuyển đổi **List / Board**, nút **Tạo công việc mới**.
  - **Khu vực thống kê (`StatsBar`)**: 4 thẻ số liệu rõ ràng.
  - **Thanh bộ lọc (`FilterBar`)** + **Vùng hiển thị (`TaskList` / `TaskCard`)**.
  - **Modal Thêm / Cập nhật (`TaskFormModal`)** và **Modal Xác nhận xóa (`DeleteModal`)**.
- Responsive tốt trên desktop và mobile.

---

## 6. Tech Stack & Triển khai

- **Client (`source/client/`)**: React + Vite + JavaScript (ESM) + Tailwind CSS + native `fetch`.
- **Server (`source/server/`)**: Node.js + Express + Mongoose + JavaScript (ESM) + `cors` + `dotenv`.
- **Database**: MongoDB Atlas.
- **Triển khai**: GitHub (quản lý mã nguồn), Render (Backend), Vercel (Frontend).

---

## 7. Phân công nhóm 3 thành viên

- **TV1 — Full Client (`source/client/`)**: Toàn bộ giao diện React, gọi API theo `API_CONTRACT.md`, xử lý UI state/loading/thông báo.
- **TV2 — Full Server (`source/server/`)**: Model `Task`, validate, 6 API CRUD/lọc/thống kê, xử lý lỗi và test API bằng Postman.
- **TV3 — Codebase, Hạ tầng & Deploy**: Dựng khung dự án, MongoDB Atlas, GitHub, chốt `API_CONTRACT.md`, deploy Render + Vercel, kiểm thử E2E toàn hệ thống.
