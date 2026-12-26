import { useEffect } from "react";

/**
 * Hộp thoại xác nhận trước khi xóa công việc (Chức năng 4).
 * Khóa nút khi đang gọi API DELETE /api/tasks/:id và hiển thị lỗi nếu có.
 */
export default function DeleteModal({
  task,
  isDeleting = false,
  error = "",
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task, isDeleting, onCancel]);

  if (!task) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isDeleting) {
          onCancel();
        }
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4.5 6h11M8 6V4.5a1 1 0 011-1h2a1 1 0 011 1V6m-6 0l.7 9.5a1 1 0 001 .9h4.6a1 1 0 001-.9L14 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>

          <div>
            <h2
              id="delete-modal-title"
              className="text-base font-bold text-slate-900"
            >
              Xác nhận xóa công việc
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Bạn có chắc muốn xóa công việc{" "}
              <span className="font-semibold text-slate-900 break-words">
                “{task.title}”
              </span>
              ? Hành động này sẽ xóa dữ liệu khỏi cơ sở dữ liệu và không thể
              hoàn tác.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onConfirm(task)}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
          >
            {isDeleting && (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}
            <span>{isDeleting ? "Đang xóa..." : "Xác nhận xóa"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
