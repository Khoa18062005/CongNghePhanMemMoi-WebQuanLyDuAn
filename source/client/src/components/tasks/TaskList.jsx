import TaskCard from "./TaskCard.jsx";

/**
 * Khu vực hiển thị danh sách công việc (Chức năng 2).
 * Hỗ trợ 2 chế độ:
 * - `list`: danh sách thẻ công việc.
 * - `board`: Board 3 cột suy ra (Chưa hoàn thành | Quá hạn | Đã hoàn thành) theo ADR-002.
 *
 * TODO(TV1):
 * - Bổ sung trạng thái loading, error và empty state thân thiện.
 * - Hoàn thiện chế độ xem `board` chia đúng 3 cột từ mảng `tasks`:
 *   + Chưa hoàn thành: !task.isCompleted && !isOverdue
 *   + Quá hạn: !task.isCompleted && isOverdue
 *   + Đã hoàn thành: task.isCompleted
 */
export default function TaskList({
  tasks,
  viewMode,
  onToggle,
  onEdit,
  onDelete,
}) {
  if (!tasks.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        Chưa có công việc nào. TODO(TV1): Kết nối API `GET /api/tasks` để hiển
        thị dữ liệu từ MongoDB.
      </div>
    );
  }

  return (
    <div
      className={
        viewMode === "board"
          ? "grid grid-cols-1 gap-4 lg:grid-cols-3"
          : "space-y-3"
      }
    >
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
