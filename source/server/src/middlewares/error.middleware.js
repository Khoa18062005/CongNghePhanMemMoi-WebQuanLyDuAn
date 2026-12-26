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
 * Tạo lỗi HTTP có statusCode và danh sách errors tùy chọn.
 */
export function createHttpError(statusCode, message, errors) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (Array.isArray(errors) && errors.length > 0) {
    error.errors = errors;
  }
  return error;
}

/**
 * Middleware xử lý lỗi tập trung cho Express.
 * Đảm bảo mọi lỗi trả về đúng format: { success: false, message, errors? }.
 */
export function errorHandler(err, _req, res, _next) {
  // Lỗi JSON body không hợp lệ từ express.json()
  if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    Object.prototype.hasOwnProperty.call(err, "body")
  ) {
    return res.status(400).json({
      success: false,
      message: "Dữ liệu JSON gửi lên không hợp lệ",
    });
  }

  // Lỗi ObjectId hoặc ép kiểu dữ liệu Mongoose (CastError)
  if (err.name === "CastError") {
    const isObjectIdError = err.kind === "ObjectId" || err.path === "_id";
    const message = isObjectIdError
      ? "Mã công việc (id) không hợp lệ"
      : `Giá trị không hợp lệ cho trường ${err.path}`;

    return res.status(400).json({
      success: false,
      message,
      errors: [message],
    });
  }

  // Lỗi validation từ Mongoose Schema
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors || {}).map((item) => {
      if (item.name === "CastError" && item.path === "deadline") {
        return "Hạn hoàn thành phải là ngày giờ hợp lệ";
      }
      return item.message;
    });

    return res.status(400).json({
      success: false,
      message: errors[0] || "Dữ liệu không hợp lệ",
      errors,
    });
  }

  // Lỗi custom có gắn statusCode (400, 403, 404, ...)
  if (err.statusCode) {
    const payload = {
      success: false,
      message: err.message || "Yêu cầu không hợp lệ",
    };

    if (Array.isArray(err.errors) && err.errors.length > 0) {
      payload.errors = err.errors;
    }

    return res.status(err.statusCode).json(payload);
  }

  // Lỗi không xác định phía server (500)
  console.error("[Server Error]", err);
  return res.status(500).json({
    success: false,
    message: "Lỗi máy chủ nội bộ",
  });
}
