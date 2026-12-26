import { formatDateTime, isTaskOverdue } from "../../utils/taskHelpers.js";

/**
 * Thẻ hiển thị 1 công việc (Chức năng 2 & 5):
 * Tên công việc, mô tả ngắn, ngày tạo, hạn hoàn thành, mức ưu tiên, trạng thái, nút Sửa / Xóa / Toggle.
 *
 * TODO(TV1):
 * - Thiết kế badge màu theo priority (Low / Medium / High) và làm nổi bật thẻ khi `overdue === true`.
 * - Kết nối sự kiện `onToggle`, `onEdit`, `onDelete`.
 */
export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const overdue = task.isOverdue ?? isTaskOverdue(task);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={Boolean(task.isCompleted)}
            onChange={() => onToggle(task)}
            className="mt-1 h-4 w-4 cursor-pointer rounded border-slate-300"
          />
          <div>
            <h3
              className={`font-semibold ${
                task.isCompleted
                  ? "text-slate-400 line-through"
                  : "text-slate-900"
              }`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p className="mt-1 text-sm text-slate-600">{task.description}</p>
            )}
          </div>
        </div>

        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          {task.priority}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex flex-wrap gap-3">
          <span>Tạo: {formatDateTime(task.createdAt)}</span>
          <span className={overdue ? "font-semibold text-red-600" : ""}>
            Hạn: {formatDateTime(task.deadline)}
            {overdue ? " (Quá hạn)" : ""}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="text-blue-600 hover:underline"
          >
            Sửa
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="text-red-600 hover:underline"
          >
            Xóa
          </button>
        </div>
      </div>
    </article>
  );
}
