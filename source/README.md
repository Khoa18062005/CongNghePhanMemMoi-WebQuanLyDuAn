# Todo App — Ứng Dụng Quản Lý Công Việc (Buổi 15)

Ứng dụng quản lý công việc trên nền tảng Web xây dựng bằng **React + Vite + Tailwind CSS** (Frontend) và **Node.js + Express + MongoDB Atlas** (Backend).

---

## Cấu trúc thư mục

```text
source/
├── AGENTS.md           # Quy tắc dự án & tóm tắt API Contract
├── PROGRESS.md         # Theo dõi tiến độ và handoff
├── README.md           # Tài liệu hướng dẫn chạy & deploy
├── client/             # Frontend React (Vite + Tailwind CSS) — TV1 phụ trách
└── server/             # Backend Express (Node.js + Mongoose) — TV2 phụ trách
```

*(Các tài liệu đặc tả chi tiết nằm ở thư mục `../plan/`: `SPEC.md`, `API_CONTRACT.md`, `ADR.md`, `PLAN.md`.)*

---

## 1. Chạy dự án ở máy cá nhân (Local)

Yêu cầu: **Node.js >= 18** (khuyên dùng v20+).

### Bước 1: Chạy Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Mở server/.env và điền MONGODB_URI của MongoDB Atlas
npm run dev
```
Kiểm tra server hoạt động tại: `http://localhost:5000/api/health`

### Bước 2: Chạy Frontend (`client/`)
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Mở trình duyệt tại: `http://localhost:5173`

---

## 2. Biến môi trường

### `server/.env`
| Biến | Bắt buộc | Mô tả |
| --- | --- | --- |
| `PORT` | Không (mặc định `5000`) | Cổng chạy Express server |
| `MONGODB_URI` | Có | Chuỗi kết nối MongoDB Atlas |
| `CLIENT_URL` | Có (khi deploy) | URL Frontend được phép gọi API (CORS), ví dụ `http://localhost:5173` hoặc domain Vercel |

### `client/.env`
| Biến | Bắt buộc | Mô tả |
| --- | --- | --- |
| `VITE_API_URL` | Có | Base URL của Backend API (ví dụ `http://localhost:5000/api`) |

---

## 3. Hướng dẫn Triển khai (TV3)

> Lưu ý: Gốc GitHub repo là thư mục `Buổi 15/`, nên Root Directory là `source/server` (Render) và `source/client` (Vercel).

### Backend lên Render
1. Tạo **Web Service** mới kết nối với repo GitHub (nhánh `main`).
2. **Root Directory**: `source/server`
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. **Health Check Path**: `/api/health`
6. Thêm Environment Variables: `MONGODB_URI`, `CLIENT_URL`.
7. Kiểm tra `https://<render-app>.onrender.com/api/health`.

### Frontend lên Vercel
1. Import repo GitHub vào Vercel (nhánh `main`).
2. **Root Directory**: `source/client`
3. **Framework Preset**: `Vite` (Build Command: `npm run build`, Output Directory: `dist`)
4. Thêm Environment Variable: `VITE_API_URL=https://<render-app>.onrender.com/api`.
5. Deploy xong, quay lại Render cập nhật `CLIENT_URL=https://<vercel-app>.vercel.app`.

*(Xem hướng dẫn từng bước kèm xử lý lỗi phổ biến tại `../plan/DEPLOY.md`.)*
