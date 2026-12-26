/**
 * Header chính: tiêu đề, ô tìm kiếm theo tên, nút chuyển đổi List/Board và nút Tạo công việc mới.
 *
 * TODO(TV1):
 * - Gắn debounce cho ô tìm kiếm trước khi gọi API `GET /api/tasks?search=...`.
 * - Hoàn thiện style nút chuyển đổi chế độ xem List / Board và nút "+ Tạo công việc".
 */
export default function Header({
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  onOpenCreateModal,
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
        <p className="text-sm text-slate-500">
          Quản lý công việc, mức ưu tiên và hạn hoàn thành
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tên công việc..."
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 text-sm">
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            className={`rounded-md px-3 py-1 font-medium ${
              viewMode === "list"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600"
            }`}
          >
            Danh sách
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("board")}
            className={`rounded-md px-3 py-1 font-medium ${
              viewMode === "board"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600"
            }`}
          >
            Board 3 cột
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Tạo công việc
        </button>
      </div>
    </header>
  );
}
