# DEPLOY.md — Hướng Dẫn Triển Khai Render (Backend) & Vercel (Frontend)

> Repo GitHub: `CongNghePhanMemMoi-WebQuanLyDuAn` (gốc repo chứa `document/`, `plan/`, `source/`, `render.yaml`).
> Nhánh deploy production: **`main`**.

---

## 1. Triển khai Backend lên Render

### Cách A: Tạo Web Service thủ công (khuyên dùng vì trực quan)
1. Đăng nhập [render.com](https://render.com) bằng GitHub → bấm **+ New** → chọn **Web Service**.
2. Chọn repo **`CongNghePhanMemMoi-WebQuanLyDuAn`**.
3. Điền chính xác các thông số sau:
   - **Name**: `todo-app-server` *(hoặc tên nhóm chọn)*
   - **Branch**: `main`
   - **Root Directory**: `source/server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
4. Kéo xuống mục **Environment Variables** → bấm **Add Environment Variable**:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = *(chuỗi MongoDB Atlas đã test kết nối thành công)*
   - `CLIENT_URL` = `http://localhost:5173` *(tạm thời; sẽ cập nhật thêm domain Vercel ở Bước 3)*
5. *(Tùy chọn)* Ở mục **Advanced → Health Check Path**, điền `/api/health`.
6. Bấm **Create Web Service** và đợi Render build (~1–2 phút).

### Cách B: Dùng sẵn `render.yaml` (Blueprint)
- Bấm **+ New** → **Blueprint** → chọn repo → điền giá trị cho 2 biến `MONGODB_URI` và `CLIENT_URL` → bấm **Apply**.

### Kiểm tra Render thành công
Mở trình duyệt truy cập:
- `https://<ten-service>.onrender.com/api/health`
- Kết quả phải trả về:
  ```json
  {
    "success": true,
    "data": {
      "status": "ok",
      "database": "connected"
    }
  }
  ```

---

## 2. Triển khai Frontend lên Vercel

1. Đăng nhập [vercel.com](https://vercel.com) bằng GitHub → bấm **Add New...** → **Project**.
2. Chọn **Import** repo **`CongNghePhanMemMoi-WebQuanLyDuAn`**.
3. Điền chính xác các thông số:
   - **Root Directory**: bấm **Edit** → chọn **`source/client`**
   - **Framework Preset**: `Vite` *(Vercel tự nhận)*
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Mở mục **Environment Variables** → thêm:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://<ten-service>.onrender.com/api` *(nhớ có `/api` ở cuối!)*
5. Bấm **Deploy** và đợi ~1 phút để nhận link `https://<ten-app>.vercel.app`.

---

## 3. Khớp CORS giữa Vercel và Render (Bước hay quên nhất!)

Sau khi có link Vercel `https://<ten-app>.vercel.app`:
1. Quay lại **Render** → mở service Backend → vào mục **Environment**.
2. Cập nhật biến **`CLIENT_URL`** thành:
   ```text
   https://<ten-app>.vercel.app,http://localhost:5173
   ```
   *(Để cả bản Vercel lẫn máy local đều gọi được API.)*
3. Bấm **Save Changes** (Render sẽ tự khởi động lại trong ~30 giây).

---

## 4. Lưu ý & Xử lý lỗi hay gặp

- **Render gói Free bị "ngủ" sau 15 phút không có truy cập**: Request đầu tiên sau khi ngủ có thể mất 20–40 giây để khởi động lại — hoàn toàn bình thường, F5 lại là chạy nhanh.
- **Lỗi CORS trên Console trình duyệt**: Kiểm tra lại `CLIENT_URL` trên Render đã đúng chính xác link `https://...vercel.app` chưa (không sai chính tả, đúng `https://`).
- **Frontend gọi nhầm `localhost:5000` sau khi deploy**: Kiểm tra lại biến `VITE_API_URL` trên Vercel; sau khi sửa env trên Vercel bắt buộc phải bấm **Redeploy** thì Vite mới nhúng biến mới vào bản build.
- **Render báo `database: "disconnected"`**: Kiểm tra lại **MongoDB Atlas → Database & Network Access → IP Access List** đã có `0.0.0.0/0` (`Active`) chưa.
