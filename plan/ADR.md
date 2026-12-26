# ADR — Architecture Decision Records

> Lưu lại các quyết định kiến trúc cốt lõi của dự án Todo App để cả nhóm và AI không tự ý thay đổi cấu trúc giữa chừng.

---

## ADR-001: Dùng JavaScript (ESM) cho cả Client & Server và Tailwind CSS cho Client

- **Trạng thái**: Đã chốt
- **Bối cảnh**: Nhóm gồm 3 thành viên chia rõ Client / Server / Codebase-Deploy, cần triển khai nhanh, dễ đọc và đồng nhất cấu hình giữa hai thư mục.
- **Quyết định**:
  - Dùng JavaScript chuẩn ES Modules (`"type": "module"`) ở cả `source/client/` (React + Vite) và `source/server/` (Node.js + Express + Mongoose).
  - Dùng **Tailwind CSS** ở `source/client/` để dựng giao diện phong cách Atlas nhanh và đồng bộ.
- **Hệ quả**: Không cần bước build TypeScript phía server; triển khai trực tiếp trên Render bằng `node src/server.js`. Nhóm cần tuân thủ nghiêm ngặt `API_CONTRACT.md` để bù cho việc không có static type checking.

---

## ADR-002: Giữ đúng 7 thuộc tính `Task` và suy ra Board 3 cột trên UI

- **Trạng thái**: Đã chốt
- **Bối cảnh**: Đề bài quy định bảng thuộc tính chỉ có `isCompleted: Boolean` (không có trường `status`), trong khi hình mẫu Atlas có dạng Board nhiều cột.
- **Quyết định**:
  - Giữ đúng 7 thuộc tính `id`, `title`, `description`, `createdAt`, `deadline`, `priority`, `isCompleted` trong MongoDB.
  - Trên UI, hỗ trợ xem **Danh sách (List)** và chế độ **Board 3 cột suy ra**:
    1. *Chưa hoàn thành*: `!isCompleted && deadline >= now`
    2. *Quá hạn*: `!isCompleted && deadline < now`
    3. *Đã hoàn thành*: `isCompleted === true`
- **Hệ quả**: Đáp ứng 100% schema của đề bài mà vẫn giữ được trải nghiệm trực quan giống giao diện mẫu.

---

## ADR-003: Định nghĩa `deadline` (ISO 8601) và quy tắc Quá hạn (`isOverdue`)

- **Trạng thái**: Đã chốt
- **Bối cảnh**: Nếu không thống nhất quy tắc "quá hạn", Client và Server dễ tính lệch nhau (nhất là với công việc đã hoàn thành hoặc khác múi giờ).
- **Quyết định**:
  - `deadline` lưu đầy đủ **ngày + giờ** theo chuẩn UTC ISO 8601 trong MongoDB.
  - Quá hạn được định nghĩa thống nhất: `isCompleted === false && deadline < now`.
  - Công việc đã hoàn thành không tính là quá hạn.
- **Hệ quả**: Số liệu thống kê `overdue`, bộ lọc `filter=overdue` và nhãn cảnh báo trên UI luôn khớp nhau 100%.

---

## ADR-004: Xử lý lọc, tìm kiếm và thống kê tại Backend API

- **Trạng thái**: Đã chốt
- **Bối cảnh**: Cần chia đều khối lượng giữa TV1 (Client) và TV2 (Server), đồng thời đảm bảo đúng thực tế khi dữ liệu lớn.
- **Quyết định**:
  - Backend chịu trách nhiệm truy vấn lọc (`GET /api/tasks?filter=...&search=...`) và tính thống kê (`GET /api/tasks/stats`) trực tiếp trên MongoDB.
  - Client gọi API theo trạng thái bộ lọc hiện tại và refetch cả danh sách lẫn thống kê sau mỗi thao tác thay đổi dữ liệu.
- **Hệ quả**: Frontend gọn nhẹ, tránh lệch múi giờ hoặc lệch logic tính toán giữa trình duyệt người dùng và máy chủ.

---

## ADR-005: Kiến trúc tối giản (nguyên tắc `ponytail` / YAGNI)

- **Trạng thái**: Đã chốt
- **Bối cảnh**: Dự án chỉ có 1 thực thể nghiệp vụ (`Task`) và 6 chức năng API chính. Thêm quá nhiều lớp trừu tượng hoặc thư viện sẽ làm nhóm khó hiểu và khó debug.
- **Quyết định**:
  - **Server**: chỉ dùng 3 tầng `Route → Controller → Model` + `error.middleware.js`. Không tách thừa `Service` / `Repository`. Dùng `node --watch` có sẵn của Node thay cho `nodemon`.
  - **Client**: dùng React `useState`/`useEffect` + native `fetch` + `Intl.DateTimeFormat`. Không cài thêm Redux, Zustand, Axios, Moment/Dayjs.
- **Hệ quả**: Codebase gọn, ít phụ thuộc, thời gian build trên Render/Vercel nhanh và dễ kiểm soát lỗi.
