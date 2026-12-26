# API CONTRACT & DATABASE SCHEMA

> Hợp đồng giao tiếp chính thức giữa **Client (TV1)** và **Server (TV2)**. Mọi thay đổi ở contract này phải được cả 3 thành viên thống nhất trước khi sửa code.

---

## 1. Quy ước chung

- **Base URL**:
  - Local: `http://localhost:5000/api`
  - Production (Render): `https://<ten-service>.onrender.com/api`
- **Format**: JSON (`Content-Type: application/json`), UTF-8.
- **Định dạng thời gian**: ISO 8601 UTC (ví dụ: `"2026-12-30T17:00:00.000Z"`).
- **Cấu trúc Response chuẩn**:
  - Thành công:
    ```json
    {
      "success": true,
      "data": {},
      "message": "Mô tả ngắn (tùy chọn)"
    }
    ```
  - Thất bại:
    ```json
    {
      "success": false,
      "message": "Thông báo lỗi dễ hiểu cho người dùng",
      "errors": ["Chi tiết lỗi validation (nếu có)"]
    }
    ```

---

## 2. Đối tượng `Task` trong JSON

Mongoose chuyển `_id` thành `id` (string), ẩn `__v`, và gắn trường tính toán `isOverdue` khi trả về cho Client:

```json
{
  "id": "676d1a2b3c4d5e6f7a8b9c0d",
  "title": "Hoàn thành báo cáo buổi 15",
  "description": "Kiểm thử API và chụp màn hình kết quả deploy",
  "createdAt": "2026-12-26T01:00:00.000Z",
  "deadline": "2026-12-30T10:00:00.000Z",
  "priority": "High",
  "isCompleted": false,
  "isOverdue": false
}
```

> **Quy tắc `isOverdue`**: `isCompleted === false && new Date(deadline) < new Date()`.

---

## 3. Danh sách Endpoints

### 3.1. Health Check (TV3 dùng kiểm tra Render)
- **Endpoint**: `GET /api/health`
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "status": "ok",
      "database": "connected",
      "timestamp": "2026-12-26T01:00:00.000Z"
    }
  }
  ```

---

### 3.2. Lấy danh sách công việc (F2 + F6: Lọc & Tìm kiếm)
- **Endpoint**: `GET /api/tasks`
- **Query Parameters** (tùy chọn, có thể kết hợp):
  - `filter`: một trong các giá trị:
    - `all` *(mặc định)* — tất cả công việc
    - `completed` — `isCompleted === true`
    - `incomplete` — `isCompleted === false`
    - `high` — `priority === "High"`
    - `overdue` — `isCompleted === false && deadline < now`
  - `search`: chuỗi tìm kiếm không phân biệt hoa/thường theo `title` (ví dụ: `?filter=incomplete&search=báo cáo`).
- **Sắp xếp mặc định**: `createdAt` giảm dần (mới tạo lên trước).
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "676d1a2b3c4d5e6f7a8b9c0d",
        "title": "Hoàn thành báo cáo buổi 15",
        "description": "Kiểm thử API",
        "createdAt": "2026-12-26T01:00:00.000Z",
        "deadline": "2026-12-30T10:00:00.000Z",
        "priority": "High",
        "isCompleted": false,
        "isOverdue": false
      }
    ]
  }
  ```
- **Lỗi `400 Bad Request`**: khi `filter` không thuộc 5 giá trị hợp lệ trên.

---

### 3.3. Thống kê công việc (F7)
> ⚠️ Route `/api/tasks/stats` phải được khai báo **TRƯỚC** `/api/tasks/:id` trong Express router.

- **Endpoint**: `GET /api/tasks/stats`
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "total": 12,
      "completed": 5,
      "incomplete": 7,
      "overdue": 2
    }
  }
  ```
- **Định nghĩa công thức**:
  - `total`: tổng số document trong collection `tasks`.
  - `completed`: số task có `isCompleted === true`.
  - `incomplete`: số task có `isCompleted === false`.
  - `overdue`: số task có `isCompleted === false && deadline < now`.
  *(Lưu ý: `overdue` là tập con của `incomplete`, và `completed + incomplete === total`.)*

---

### 3.4. Thêm công việc mới (F1)
- **Endpoint**: `POST /api/tasks`
- **Request Body**:
  ```json
  {
    "title": "Thiết kế giao diện React",
    "description": "Dựng Sidebar, StatsBar và TaskList",
    "deadline": "2026-12-29T16:30:00.000Z",
    "priority": "High"
  }
  ```
- **Validation**:
  - `title`: bắt buộc, chuỗi không rỗng sau `trim()`, tối đa 150 ký tự.
  - `description`: tùy chọn, chuỗi tối đa 2000 ký tự (mặc định `""`).
  - `deadline`: bắt buộc, ngày giờ ISO 8601 hợp lệ.
  - `priority`: bắt buộc (hoặc mặc định `"Medium"`), thuộc `["Low", "Medium", "High"]`.
- **Response `201 Created`**:
  ```json
  {
    "success": true,
    "message": "Tạo công việc thành công",
    "data": {
      "id": "676d1a2b3c4d5e6f7a8b9c0d",
      "title": "Thiết kế giao diện React",
      "description": "Dựng Sidebar, StatsBar và TaskList",
      "createdAt": "2026-12-26T01:15:00.000Z",
      "deadline": "2026-12-29T16:30:00.000Z",
      "priority": "High",
      "isCompleted": false,
      "isOverdue": false
    }
  }
  ```
- **Lỗi `400 Bad Request`**: thiếu trường bắt buộc hoặc giá trị không hợp lệ.

---

### 3.5. Cập nhật công việc (F3)
- **Endpoint**: `PUT /api/tasks/:id`
- **Request Body**:
  ```json
  {
    "title": "Thiết kế giao diện React (v2)",
    "description": "Bổ sung chế độ xem Board 3 cột",
    "deadline": "2026-12-31T12:00:00.000Z",
    "priority": "Medium"
  }
  ```
- **Quy tắc**:
  - Chỉ cập nhật 4 trường: `title`, `description`, `deadline`, `priority`.
  - Không cho phép ghi đè `createdAt` hoặc `id`.
- **Response `200 OK`**: trả về object `Task` sau khi cập nhật.
- **Lỗi**: `400 Bad Request` (sai định dạng `id` hoặc dữ liệu không hợp lệ), `404 Not Found` (không tìm thấy `id`).

---

### 3.6. Đánh dấu hoàn thành / chưa hoàn thành (F5)
- **Endpoint**: `PATCH /api/tasks/:id/toggle`
- **Request Body**: không cần body (server tự đảo `isCompleted = !task.isCompleted`).
- **Response `200 OK`**: trả về object `Task` với trạng thái `isCompleted` và `isOverdue` mới.
- **Lỗi**: `400 Bad Request` (sai định dạng `id`), `404 Not Found` (không tìm thấy `id`).

---

### 3.7. Xóa công việc (F4)
- **Endpoint**: `DELETE /api/tasks/:id`
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "message": "Đã xóa công việc",
    "data": {
      "id": "676d1a2b3c4d5e6f7a8b9c0d"
    }
  }
  ```
- **Lỗi**: `400 Bad Request` (sai định dạng `id`), `404 Not Found` (không tìm thấy `id`).

---

## 4. Database Schema (MongoDB — Collection `tasks`)

```js
{
  title:       { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, default: "", trim: true, maxlength: 2000 },
  createdAt:   { type: Date, default: Date.now, immutable: true },
  deadline:    { type: Date, required: true },
  priority:    { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  isCompleted: { type: Boolean, default: false }
}
```

### Index gợi ý (hỗ trợ lọc & thống kê nhanh)
- `{ isCompleted: 1, deadline: 1 }` — phục vụ lọc `overdue`, `completed`, `incomplete` và thống kê.
- `{ priority: 1 }` — phục vụ lọc `high`.
- `{ createdAt: -1 }` — phục vụ sắp xếp danh sách mặc định.
