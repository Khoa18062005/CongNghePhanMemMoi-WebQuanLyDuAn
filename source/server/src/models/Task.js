import mongoose from "mongoose";

/**
 * Schema Task giữ đúng 7 thuộc tính theo SPEC.md & API_CONTRACT.md:
 * id (_id), title, description, createdAt, deadline, priority, isCompleted.
 *
 * TODO(TV2):
 * 1. Rà soát và bổ sung thông báo lỗi validation tiếng Việt nếu cần.
 * 2. Cấu hình `toJSON` transform để:
 *    - Chuyển `_id` thành `id` (string), xóa `_id` và `__v`.
 *    - Gắn thêm trường tính toán `isOverdue = !ret.isCompleted && new Date(ret.deadline) < new Date()`.
 * 3. Khai báo index hỗ trợ lọc và thống kê:
 *    - { isCompleted: 1, deadline: 1 }
 *    - { priority: 1 }
 *    - { createdAt: -1 }
 */
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Tên công việc không được để trống"],
    trim: true,
    maxlength: [150, "Tên công việc tối đa 150 ký tự"],
  },
  description: {
    type: String,
    default: "",
    trim: true,
    maxlength: [2000, "Mô tả tối đa 2000 ký tự"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  deadline: {
    type: Date,
    required: [true, "Hạn hoàn thành không được để trống"],
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium",
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
});

const Task = mongoose.model("Task", taskSchema);

export default Task;
