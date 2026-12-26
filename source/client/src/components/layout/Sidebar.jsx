import { FILTER_OPTIONS } from "../../utils/taskHelpers.js";

/**
 * Sidebar điều hướng bên trái (tham khảo bố cục mẫu Atlas – My Tasks).
 *
 * TODO(TV1):
 * - Thiết kế đẹp theo mẫu Atlas, hỗ trợ responsive (đóng/mở trên mobile).
 * - Đồng bộ trạng thái activeFilter với FilterBar và hiển thị số đếm tương ứng từ `stats`.
 */
export default function Sidebar({ activeFilter, onSelectFilter }) {
  return (
    <aside className="w-60 shrink-0 border-r border-slate-200 bg-white p-4">
      <div className="mb-6 flex items-center gap-2 px-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
          T
        </span>
        <span className="text-lg font-semibold text-slate-900">Todo Atlas</span>
      </div>

      <nav className="space-y-1">
        {FILTER_OPTIONS.map((item) => {
          const isActive = activeFilter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelectFilter(item.value)}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
