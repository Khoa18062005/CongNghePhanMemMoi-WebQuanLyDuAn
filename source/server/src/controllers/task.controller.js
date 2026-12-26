/**
 * Controllers xử lý nghiệp vụ Task theo API_CONTRACT.md.
 * TV2 triển khai toàn bộ 6 hàm bên dưới trên nhánh `server`.
 */

// TODO(TV2): GET /api/tasks?filter=all|completed|incomplete|high|overdue&search=<keyword>
// - Validate query `filter` (nếu không hợp lệ -> 400).
// - Xây dựng filter MongoDB tương ứng (lưu ý overdue: isCompleted=false && deadline < new Date()).
// - Nếu có `search`, lọc không phân biệt hoa/thường theo `title`.
// - Sắp xếp `createdAt` giảm dần, trả `{ success: true, data: tasks }`.
export async function getTasks(_req, res) {
  res.status(501).json({
    success: false,
    message: "TODO(TV2): Chưa triển khai GET /api/tasks",
  });
}

// TODO(TV2): GET /api/tasks/stats
// - Tính 4 chỉ số từ MongoDB: { total, completed, incomplete, overdue }.
// - Lưu ý: overdue = isCompleted: false && deadline < new Date().
// - Trả `{ success: true, data: { total, completed, incomplete, overdue } }`.
export async function getTaskStats(_req, res) {
  res.status(501).json({
    success: false,
    message: "TODO(TV2): Chưa triển khai GET /api/tasks/stats",
  });
}

// TODO(TV2): POST /api/tasks
// - Nhận { title, description, deadline, priority } từ req.body.
// - Validate dữ liệu (title không rỗng, deadline hợp lệ, priority thuộc Low/Medium/High).
// - Lưu vào MongoDB và trả HTTP 201 `{ success: true, message, data: createdTask }`.
export async function createTask(_req, res) {
  res.status(501).json({
    success: false,
    message: "TODO(TV2): Chưa triển khai POST /api/tasks",
  });
}

// TODO(TV2): PUT /api/tasks/:id
// - Chỉ cho phép cập nhật { title, description, deadline, priority } (không cho sửa createdAt/id).
// - Kiểm tra id hợp lệ (400), không tìm thấy (404), bật `runValidators: true`.
// - Trả `{ success: true, message, data: updatedTask }`.
export async function updateTask(_req, res) {
  res.status(501).json({
    success: false,
    message: "TODO(TV2): Chưa triển khai PUT /api/tasks/:id",
  });
}

// TODO(TV2): PATCH /api/tasks/:id/toggle
// - Tìm task theo id (400 nếu sai định dạng, 404 nếu không tồn tại).
// - Đảo `task.isCompleted = !task.isCompleted`, lưu lại và trả `{ success: true, data: task }`.
export async function toggleTask(_req, res) {
  res.status(501).json({
    success: false,
    message: "TODO(TV2): Chưa triển khai PATCH /api/tasks/:id/toggle",
  });
}

// TODO(TV2): DELETE /api/tasks/:id
// - Xóa task theo id (400 nếu sai định dạng, 404 nếu không tồn tại).
// - Trả `{ success: true, message: "Đã xóa công việc", data: { id } }`.
export async function deleteTask(_req, res) {
  res.status(501).json({
    success: false,
    message: "TODO(TV2): Chưa triển khai DELETE /api/tasks/:id",
  });
}
