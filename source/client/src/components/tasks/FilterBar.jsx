import { FILTER_OPTIONS } from "../../utils/taskHelpers.js";

/**
 * Thanh lọc công việc nhanh (Chức năng 6):
 * Tất cả | Chưa hoàn thành | Đã hoàn thành | Ưu tiên cao | Quá hạn.
 *
 * TODO(TV1): Tinh chỉnh giao diện tab/pill bộ lọc và trạng thái đang chọn.
 */
export default function FilterBar({ activeFilter, onSelectFilter }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {FILTER_OPTIONS.map((item) => {
        const isActive = activeFilter === item.value;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onSelectFilter(item.value)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              isActive
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
