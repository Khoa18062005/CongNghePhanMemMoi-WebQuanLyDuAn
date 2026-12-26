/**
 * Các hàm tiện ích dùng chung ở Client (tận dụng chuẩn JS/Web API, không cần thêm thư viện ngoài).
 *
 * TODO(TV1):
 * - Hoàn thiện format ngày giờ theo locale `vi-VN` (Intl.DateTimeFormat).
 * - Viết hàm chuyển đổi ISO string <-> giá trị cho <input type="datetime-local" />.
 * - Chuẩn hóa badge màu theo mức ưu tiên Low / Medium / High.
 */

export const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

export const FILTER_OPTIONS = [
  { value: "all", label: "Tất cả" },
  { value: "incomplete", label: "Chưa hoàn thành" },
  { value: "completed", label: "Đã hoàn thành" },
  { value: "high", label: "Ưu tiên cao" },
  { value: "overdue", label: "Quá hạn" },
];

export function formatDateTime(isoString) {
  if (!isoString) return "—";
  // TODO(TV1): Tinh chỉnh định dạng hiển thị (vd: 26/12/2026 14:30)
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(isoString));
}

export function isTaskOverdue(task) {
  if (!task || task.isCompleted) return false;
  return new Date(task.deadline) < new Date();
}
