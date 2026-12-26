import { FILTER_OPTIONS } from "../../utils/taskHelpers.js";

function FilterIcon({ value, isActive }) {
  const color = isActive ? "text-blue-600" : "text-slate-400";
  switch (value) {
    case "all":
      return (
        <svg className={`h-4 w-4 ${color}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="3" width="5.5" height="5.5" rx="1.2" />
          <rect x="11.5" y="3" width="5.5" height="5.5" rx="1.2" />
          <rect x="3" y="11.5" width="5.5" height="5.5" rx="1.2" />
          <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.2" />
        </svg>
      );
    case "incomplete":
      return (
        <svg className={`h-4 w-4 ${color}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="10" cy="10" r="7" />
          <path d="M10 6.5V10l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "completed":
      return (
        <svg className={`h-4 w-4 ${color}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="10" cy="10" r="7" />
          <path d="M7 10.2l2 2 4-4.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "high":
      return (
        <svg className={`h-4 w-4 ${color}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M5 17V4m0 0h9l-2 3.5L14 11H5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "overdue":
      return (
        <svg className={`h-4 w-4 ${color}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M10 3.5L17 16H3L10 3.5z" strokeLinejoin="round" />
          <path d="M10 8v3.5M10 14h.01" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

/**
 * Sidebar điều hướng bên trái lấy cảm hứng từ Atlas – My Tasks.
 * Hỗ trợ responsive drawer trên mobile và đồng bộ số liệu với StatsBar.
 */
export default function Sidebar({
  activeFilter,
  onSelectFilter,
  stats,
  isOpen,
  onClose,
}) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const handleSelect = (value) => {
    onSelectFilter(value);
    onClose?.();
  };

  return (
    <>
      {/* Backdrop trên mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z" />
              </svg>
            </span>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900">
                Todo Atlas
              </span>
              <span className="block text-[11px] font-medium text-slate-400">
                Workspace
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thanh điều hướng"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Bộ lọc công việc
          </p>
          <nav className="space-y-1" aria-label="Điều hướng bộ lọc công việc">
            {FILTER_OPTIONS.map((item) => {
              const isActive = activeFilter === item.value;
              const count = item.statKey ? stats?.[item.statKey] : null;
              const isOverduePill = item.value === "overdue" && count > 0;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleSelect(item.value)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-50 text-blue-700 shadow-2xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <FilterIcon value={item.value} isActive={isActive} />
                    <span>{item.label}</span>
                  </span>

                  {typeof count === "number" && (
                    <span
                      className={`inline-flex min-w-6 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        isOverduePill
                          ? "bg-rose-100 text-rose-700"
                          : isActive
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Completion Progress Summary */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600">Tiến độ hoàn thành</span>
              <span className="font-semibold text-blue-600">
                {completionRate}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {stats.completed} / {stats.total} công việc đã xong
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
