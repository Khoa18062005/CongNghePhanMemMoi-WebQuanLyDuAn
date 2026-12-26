import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import {
  createHttpError,
  errorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware.js";
import taskRoutes from "./routes/task.routes.js";

const app = express();

// Cấu hình CORS đọc từ biến môi trường CLIENT_URL (hỗ trợ nhiều domain ngăn cách bởi dấu phẩy, tự bỏ dấu / ở cuối)
function getAllowedOrigins() {
  return (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

app.use(
  cors({
    origin(origin, callback) {
      // Cho phép công cụ không gửi Origin (Postman, curl, Render health check)
      const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : origin;
      if (!normalizedOrigin || getAllowedOrigins().includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(
        createHttpError(403, `Origin không được phép bởi CORS: ${origin}`)
      );
    },
  })
);

app.use(express.json());

// Endpoint gốc để kiểm tra nhanh khi mở trực tiếp URL Render trên trình duyệt
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Todo App API đang hoạt động",
    health: "/api/health",
  });
});

// Endpoint kiểm tra sức khỏe server (dùng khi deploy lên Render)
app.get("/api/health", (_req, res) => {
  const dbStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  res.status(200).json({
    success: true,
    data: {
      status: "ok",
      database: dbStates[mongoose.connection.readyState] || "unknown",
      timestamp: new Date().toISOString(),
    },
  });
});

// Routes chính của ứng dụng Todo App
app.use("/api/tasks", taskRoutes);

// Xử lý 404 và lỗi tập trung
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
