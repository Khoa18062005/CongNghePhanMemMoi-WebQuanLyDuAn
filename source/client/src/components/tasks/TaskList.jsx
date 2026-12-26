import { groupTasksForBoard } from "../../utils/taskHelpers.js";
import TaskCard from "./TaskCard.jsx";

const BOARD_COLUMNS = [
  {
    key: "incomplete",
    title: "Chưa hoàn thành",
    headerBg: "bg-blue-600 text-white",
    countBg: "bg-blue-100 text-blue-700",
    columnBg: "bg-slate-100/70 border-slate-200/80",
    emptyText: "Không có công việc đang chờ thực hiện",
  },
  {
    key: "overdue",
    title: "Quá hạn",
    headerBg: "bg-rose-600 text-white",
    countBg: "bg-rose-100 text-rose-700",
    columnBg: "bg-rose-50/40 border-rose-200/70",
    emptyText: "Không có công việc quá hạn",
  },
  {
    key: "completed",
    title: "Đã hoàn thành",
    headerBg: "bg-emerald-600 text-white",
    countBg: "bg-emerald-100 text-emerald-700",
    columnBg: "bg-emerald-50/35 border-emerald-200/70",
    emptyText: "Chưa có công việc hoàn thành",
  },
];

function LoadingSkeleton({ viewMode }) {
  if (viewMode === "board") {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((col) => (
          <div
            key={col}
            className="space-y-3 rounded-2xl border border-slate-200 bg-slate-100/60 p-3.5"
          >
            <div className="h-7 w-32 animate-pulse rounded-lg bg-slate-200" />
            {[0, 1].map((card) => (
              <div
                key={card}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-16 animate-pulse rounded-full bg-slate-200" />
          </div>
          <div className="h-3.5 w-3/4 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

/**
 * Khu vực hiển thị danh sách công việc (Chức năng 2).
 * Hỗ trợ 2 chế độ:
 * - `list`: danh sách thẻ công việc.
 * - `board`: Board 3 cột suy ra (Chưa hoàn thành | Quá hạn | Đã hoàn thành) theo ADR-002.
 */
export default function TaskList({
  tasks,
  viewMode,
  isLoading,
  error,
  activeFilter,
  searchQuery,
  togglingTaskId,
  onToggle,
  onEdit,
  onDelete,
  onRetry,
  onOpenCreate,
  onResetFilters,
}) {
  if (isLoading) {
    return <LoadingSkeleton viewMode={viewMode} />;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <svg className="h-6 w-6" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M10 3.5L17 16H3L10 3.5z" strokeLinejoin="round" />
            <path d="M10 8v3.5M10 14h.01" strokeLinecap="round" />
          </svg>
        </div>
        <h3 className="mt-3 text-base font-semibold text-rose-900">
          Không thể tải danh sách công việc
        </h3>
        <p className="mt-1 text-sm text-rose-700">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const isFiltered = activeFilter !== "all" || Boolean(searchQuery?.trim());

  if (!tasks.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <svg className="h-6 w-6" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="4" y="3" width="12" height="14" rx="2" />
            <path d="M7.5 7.5h5M7.5 11h5M7.5 14h3" strokeLinecap="round" />
          </svg>
        </div>
        <h3 className="mt-3 text-base font-semibold text-slate-900">
          {isFiltered
            ? "Không tìm thấy công việc phù hợp"
            : "Chưa có công việc nào"}
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          {isFiltered
            ? "Hãy thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm."
            : "Bắt đầu bằng cách tạo công việc đầu tiên cho danh sách của bạn."}
        </p>

        <div className="mt-5 flex items-center justify-center gap-2.5">
          {isFiltered ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Xem tất cả công việc
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCreate}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              + Tạo công việc đầu tiên
            </button>
          )}
        </div>
      </div>
    );
  }

  if (viewMode === "board") {
    const grouped = groupTasksForBoard(tasks);

    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {BOARD_COLUMNS.map((col) => {
          const columnTasks = grouped[col.key] || [];
          return (
            <section
              key={col.key}
              aria-label={col.title}
              className={`flex flex-col rounded-2xl border p-3.5 ${col.columnBg}`}
            >
              <header className="mb-3 flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold shadow-2xs ${col.headerBg}`}
                  >
                    {col.title}
                  </span>
                  <span
                    className={`inline-flex min-w-6 items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold ${col.countBg}`}
                  >
                    {columnTasks.length}
                  </span>
                </div>
              </header>

              <div className="flex-1 space-y-3">
                {columnTasks.length > 0 ? (
                  columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      compact
                      isToggling={togglingTaskId === task.id}
                      onToggle={onToggle}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300/80 bg-white/60 px-4 py-8 text-center text-xs text-slate-400">
                    {col.emptyText}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          isToggling={togglingTaskId === task.id}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
