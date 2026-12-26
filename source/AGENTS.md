# AGENTS.md — System Blueprint (Todo App — Buổi 15)

> Bộ nhớ gốc & quy tắc bắt buộc cho mọi thành viên và AI Agent khi làm việc trong `source/`.

---

## 1. Tech Stack Chuẩn

- **Client (`client/`)**: React 19 + Vite + JavaScript (ESM) + Tailwind CSS + native `fetch`.
- **Server (`server/`)**: Node.js (v18+ / v24) + Express + Mongoose + JavaScript (ESM) + `cors` + `dotenv`.
- **Database**: MongoDB Atlas (`tasks` collection).
- **Deploy**: Backend trên **Render**, Frontend trên **Vercel**.

---

## 2. Quy Tắc Bất Thành Văn (Cấm Vi Phạm)

1. **Không hard-code secret & không commit `.env`**:
   - Mọi khóa/URL (`MONGODB_URI`, `CLIENT_URL`, `VITE_API_URL`) phải đọc từ biến môi trường.
   - Chỉ commit `.env.example`.
2. **Đúng phạm vi 3 thành viên (tránh merge conflict)**:
   - TV1 chỉ sửa trong `client/` (nhánh `client`).
   - TV2 chỉ sửa trong `server/` (nhánh `server`).
   - TV3 quản lý file gốc, hạ tầng, merge & deploy (`main`).
3. **Tối giản theo nguyên tắc `ponytail` (YAGNI)**:
   - Không cài thêm thư viện ngoài khi chuẩn nền tảng đã đủ (không Redux, không Zustand, không Axios, không Moment/Dayjs, không Nodemon).
   - Server giữ đúng 3 lớp `Route → Controller → Model` + `error.middleware.js`.
4. **Giữ đúng 7 thuộc tính của `Task` theo đề**:
   - `id` (`_id`), `title`, `description`, `createdAt`, `deadline`, `priority` (`"Low" | "Medium" | "High"`), `isCompleted` (`Boolean`).
   - Không tự ý thêm trường mới vào schema DB (như `status`).
5. **Quy tắc Quá hạn (`isOverdue`) thống nhất**:
   - `isOverdue = isCompleted === false && new Date(deadline) < new Date()`.
   - Công việc đã hoàn thành KHÔNG bao giờ tính là quá hạn.

---

## 3. Tóm Tắt API Contract (Không Tự Ý Đổi Format)

- Base URL: `/api`
- Response thành công: `{ "success": true, "data": ..., "message": "..." }`
- Response lỗi: `{ "success": false, "message": "...", "errors": [...] }`
- Endpoints:
  - `GET /api/health`
  - `GET /api/tasks?filter=all|completed|incomplete|high|overdue&search=<keyword>`
  - `GET /api/tasks/stats` → `{ total, completed, incomplete, overdue }`
  - `POST /api/tasks` → `201 Created`
  - `PUT /api/tasks/:id` → cập nhật `title`, `description`, `deadline`, `priority`
  - `PATCH /api/tasks/:id/toggle` → đảo `isCompleted`
  - `DELETE /api/tasks/:id` → `{ id }`

*(Chi tiết đầy đủ xem tại `../plan/API_CONTRACT.md` và `../plan/SPEC.md`.)*

---

## 4. Lệnh Chạy Nhanh

### Server (`source/server/`)
```bash
npm install
cp .env.example .env   # điền MONGODB_URI của bạn
npm run dev            # chạy development với node --watch
npm start              # chạy production (Render)
```

### Client (`source/client/`)
```bash
npm install
cp .env.example .env   # giữ http://localhost:5000/api khi chạy local
npm run dev            # mở Vite dev server (mặc định http://localhost:5173)
npm run build          # kiểm tra build production (Vercel)
```
