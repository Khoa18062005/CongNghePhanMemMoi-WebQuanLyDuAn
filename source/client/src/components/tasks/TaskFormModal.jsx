/**
 * Modal dùng chung cho Chức năng 1 (Thêm công việc) & Chức năng 3 (Cập nhật công việc).
 *
 * TODO(TV1):
 * - Khi `editingTask !== null`, điền sẵn `title`, `description`, `deadline` (datetime-local), `priority`.
 * - Validate dữ liệu phía Client (không để trống `title` và `deadline`).
 * - Gọi `onSubmit({ title, description, deadline: new Date(deadline).toISOString(), priority })`.
 * - Hiển thị trạng thái đang lưu (disabled button) và thông báo lỗi nếu API trả 400.
 */
export default function TaskFormModal({
  isOpen,
  editingTask,
  onClose,
  onSubmit,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">
          {editingTask ? "Cập nhật công việc" : "Thêm công việc mới"}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          TODO(TV1): Xây dựng form nhập title, description, deadline
          (datetime-local), priority (Low / Medium / High) và gọi onSubmit.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={() => onSubmit?.({})}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
