import { FILTER_OPTIONS } from "../../utils/taskHelpers.js";

/**
 * Thanh lọc công việc nhanh đồng bộ với Sidebar (Chức năng 6):
 * Tất cả | Chưa hoàn thành | Đã hoàn thành | Ưu tiên cao | Quá hạn.
 */
export default function FilterBar({
  activeFilter,
  onSelectFilter,
  stats,
  searchQuery,
  onClearSearch,
  resultCount,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Bộ lọc công việc">
        {FILTER_OPTIONS.map((item) => {
          const isActive = activeFilter === item.value;
          const count = item.statKey ? stats?.[item.statKey] : null;

          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectFilter(item.value)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                isActive
                  ? "border-blue-600 bg-blue-600 text-white shadow-2xs"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span>{item.label}</span>
              {typeof count === "number" && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-xs font-semibold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : item.value === "overdue" && count > 0
                        ? "bg-rose-100 text-rose-700"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        {searchQuery?.trim() && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-blue-700">
            <span>
              Từ khóa: <strong>{searchQuery.trim()}</strong>
            </span>
            <button
              type="button"
              onClick={onClearSearch}
              aria-label="Xóa từ khóa tìm kiếm"
              className="rounded-full p-0.5 hover:bg-blue-100"
            >
              ×
            </button>
          </span>
        )}
        <span>
          Hiển thị <strong className="text-slate-700">{resultCount}</strong> công việc
        </span>
      </div>
    </div>
  );
}
