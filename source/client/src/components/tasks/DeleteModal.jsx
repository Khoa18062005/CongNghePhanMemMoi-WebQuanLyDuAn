/**
 * Hộp thoại xác nhận trước khi xóa công việc (Chức năng 4).
 *
 * TODO(TV1):
 * - Hiển thị tên công việc sắp xóa, nút Hủy và nút Xác nhận xóa.
 * - Khóa nút trong lúc đang gọi API `DELETE /api/tasks/:id`.
 */
export default function DeleteModal({ task, onCancel, onConfirm }) {
  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">
          Xác nhận xóa công việc
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Bạn có chắc muốn xóa công việc{" "}
          <span className="font-semibold text-slate-900">{task.title}</span>?
          Thao tác này không thể hoàn tác.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() => onConfirm(task)}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Xác nhận xóa
          </button>
        </div>
      </div>
    </div>
  );
}
