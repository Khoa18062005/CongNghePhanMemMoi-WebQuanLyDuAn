/**
 * Xử lý route không tồn tại (404).
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Middleware xử lý lỗi tập trung cho Express.
 *
 * TODO(TV2):
 * - Bắt `err.name === "CastError"` (ObjectId không hợp lệ) -> trả 400.
 * - Bắt `err.name === "ValidationError"` (lỗi schema Mongoose) -> trả 400 kèm mảng `errors`.
 * - Hỗ trợ lỗi custom có `err.statusCode`.
 * - Giữ đúng format: { success: false, message, errors? }.
 */
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Lỗi máy chủ nội bộ",
  });
}
