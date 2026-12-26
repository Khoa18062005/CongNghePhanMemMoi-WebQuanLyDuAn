import {
  formatDateTime,
  getPriorityMeta,
  getTaskStatusMeta,
  isTaskOverdue,
} from "../../utils/taskHelpers.js";

/**
 * Thẻ hiển thị 1 công việc (Chức năng 2 & 5):
 * Tên công việc, mô tả, ngày tạo, hạn hoàn thành, mức ưu tiên, trạng thái, nút Sửa / Xóa / Toggle.
 */
export default function TaskCard({
  task,
  compact = false,
  isToggling = false,
  onToggle,
  onEdit,
  onDelete,
}) {
  const overdue = isTaskOverdue(task);
  const priorityMeta = getPriorityMeta(task.priority);
  const statusMeta = getTaskStatusMeta(task);

  return (
    <article
      className={`group rounded-xl border bg-white transition hover:shadow-xs ${
        compact ? "p-3.5" : "p-4 sm:p-5"
      } ${
        overdue
          ? "border-rose-300 bg-rose-50/35 hover:border-rose-400"
          : task.isCompleted
            ? "border-slate-200/80 bg-slate-50/50 hover:border-slate-300"
            : "border-slate-200/90 hover:border-slate-300"
      }`}
    >
      {/* Top row: Checkbox + Title + Priority badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <button
            type="button"
            role="checkbox"
            aria-checked={Boolean(task.isCompleted)}
            aria-label={
              task.isCompleted
                ? `Đánh dấu "${task.title}" chưa hoàn thành`
                : `Đánh dấu "${task.title}" đã hoàn thành`
            }
            disabled={isToggling}
            onClick={() => onToggle(task)}
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition focus:ring-2 focus:ring-blue-500/30 focus:outline-none disabled:cursor-wait disabled:opacity-60 ${
              task.isCompleted
                ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                : overdue
                  ? "border-rose-400 bg-white hover:border-rose-600"
                  : "border-slate-300 bg-white hover:border-blue-500"
            }`}
          >
            {isToggling ? (
              <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : task.isCompleted ? (
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                  clipRule="evenodd"
                />
              </svg>
            ) : null}
          </button>

          <div className="min-w-0 flex-1">
            <h3
              className={`text-sm font-semibold break-words sm:text-base ${
                task.isCompleted
                  ? "text-slate-400 line-through"
                  : "text-slate-900"
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p
                className={`mt-1 text-sm break-words ${
                  compact ? "line-clamp-2" : "line-clamp-3"
                } ${task.isCompleted ? "text-slate-400" : "text-slate-600"}`}
              >
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Priority Badge */}
        <span
          title={`Mức độ ưu tiên: ${priorityMeta.viLabel}`}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityMeta.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${priorityMeta.dotClass}`} />
          {priorityMeta.label}
        </span>
      </div>

      {/* Metadata & Actions */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-slate-500">
          {/* Status badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-medium ${statusMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>

          {/* Created date */}
          <span className="inline-flex items-center gap-1" title="Ngày tạo">
            <svg className="h-3.5 w-3.5 text-slate-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="10" cy="10" r="7" />
              <path d="M10 6.5V10l2.2 1.5" strokeLinecap="round" />
            </svg>
            <span>Tạo: {formatDateTime(task.createdAt)}</span>
          </span>

          {/* Deadline */}
          <span
            title="Hạn hoàn thành"
            className={`inline-flex items-center gap-1 ${
              overdue ? "font-semibold text-rose-600" : "text-slate-600"
            }`}
          >
            <svg
              className={`h-3.5 w-3.5 ${
                overdue ? "text-rose-500" : "text-slate-400"
              }`}
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
              <path d="M6.5 2.5v3M13.5 2.5v3M3 8.5h14" strokeLinecap="round" />
            </svg>
            <span>Hạn: {formatDateTime(task.deadline)}</span>
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Chỉnh sửa công việc ${task.title}`}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z" strokeLinejoin="round" />
            </svg>
            <span>Sửa</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Xóa công việc ${task.title}`}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M4.5 6h11M8 6V4.5a1 1 0 011-1h2a1 1 0 011 1V6m-6 0l.7 9.5a1 1 0 001 .9h4.6a1 1 0 001-.9L14 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Xóa</span>
          </button>
        </div>
      </div>
    </article>
  );
}
