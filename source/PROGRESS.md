# PROGRESS.md — Trạng Thái Tiến Độ & Handoff

> Cập nhật cuối mỗi phiên làm việc để các thành viên và AI nắm ngay trạng thái hiện tại.

---

## Trạng thái tổng quan

- **Giai đoạn hiện tại**: Giai đoạn 3 — Hoàn thiện bộ tài liệu & dựng khung Codebase (TV3).
- **Trạng thái Deploy**: Chưa deploy (chờ TV1 & TV2 hoàn tất chức năng).

---

## Đã hoàn thành

- [x] **Giai đoạn 1 (`grill-me` → `SPEC.md`)**: Chốt toàn bộ yêu cầu, stack (JS ESM + Tailwind CSS), quy tắc `deadline`/`isOverdue`, chế độ xem List + Board 3 cột suy ra, lọc & thống kê tại Backend.
- [x] **Giai đoạn 2 (`API_CONTRACT.md`, `ADR.md`)**: Chốt 7 endpoints, format JSON response, 3 index MongoDB và 5 quyết định kiến trúc.
- [x] **Giai đoạn 3 (`PLAN.md`, `AGENTS.md`, `README.md`)**: Chia tickets rõ ràng cho 3 thành viên và thiết lập bộ nhớ dự án.
- [x] **Khung Codebase (`client/` + `server/`)**: Dựng đầy đủ cấu trúc thư mục, cấu hình, file môi trường mẫu và stub có `TODO` cho TV1 và TV2.

---

## Việc tiếp theo theo từng thành viên

1. **TV3 (Codebase & Deploy)**:
   - Tạo Cluster MongoDB Atlas + lấy `MONGODB_URI`.
   - Khởi tạo repo GitHub từ thư mục `source/`, push nhánh `main`, tạo nhánh `client` và `server`.
2. **TV2 (Full Server — nhánh `server`)**:
   - Điền `server/.env` và cài package (`npm install`).
   - Triển khai các `TODO(TV2)` trong `server/src/models/Task.js`, `server/src/middlewares/error.middleware.js`, `server/src/controllers/task.controller.js`.
3. **TV1 (Full Client — nhánh `client`)**:
   - Tạo `client/.env` từ `.env.example` và cài package (`npm install`).
   - Triển khai các `TODO(TV1)` trong `client/src/api/taskApi.js`, `client/src/utils/taskHelpers.js` và các component trong `client/src/components/`.

---

## Blockers / Ghi chú

- Chưa chạy `npm install` trong `client/` và `server/` (mỗi thành viên chạy `npm install` sau khi pull code về máy).
- Nhớ giữ route `GET /api/tasks/stats` nằm **trước** `/:id` trong `server/src/routes/task.routes.js`.
