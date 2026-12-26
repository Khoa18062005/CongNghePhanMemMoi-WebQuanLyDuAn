import { useState } from "react";
import Header from "./components/layout/Header.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import StatsBar from "./components/stats/StatsBar.jsx";
import DeleteModal from "./components/tasks/DeleteModal.jsx";
import FilterBar from "./components/tasks/FilterBar.jsx";
import TaskFormModal from "./components/tasks/TaskFormModal.jsx";
import TaskList from "./components/tasks/TaskList.jsx";

/**
 * Component gốc điều phối toàn bộ giao diện Todo App.
 *
 * TODO(TV1):
 * 1. Dùng `useEffect` gọi `fetchTasks({ filter: activeFilter, search: searchQuery })` và `fetchTaskStats()`.
 * 2. Kết nối các hàm xử lý CRUD (`createTask`, `updateTask`, `toggleTask`, `deleteTask`) từ `src/api/taskApi.js`.
 * 3. Sau mỗi thao tác thành công, làm mới cả danh sách `tasks` và `stats` + hiển thị thông báo kết quả.
 */
export default function App() {
  const [tasks] = useState([]);
  const [stats] = useState({
    total: 0,
    completed: 0,
    incomplete: 0,
    overdue: 0,
  });

  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeFilter={activeFilter} onSelectFilter={setActiveFilter} />

      <div className="flex flex-1 flex-col">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onOpenCreateModal={handleOpenCreate}
        />

        <main className="mx-auto w-full max-w-6xl space-y-6 p-6">
          <StatsBar stats={stats} />
          <FilterBar
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
          />
          <TaskList
            tasks={tasks}
            viewMode={viewMode}
            onToggle={() => {
              // TODO(TV1): gọi toggleTask(task.id) rồi reload tasks & stats
            }}
            onEdit={handleOpenEdit}
            onDelete={setDeletingTask}
          />
        </main>
      </div>

      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        onClose={handleCloseForm}
        onSubmit={() => {
          // TODO(TV1): gọi createTask hoặc updateTask rồi reload tasks & stats
          handleCloseForm();
        }}
      />

      <DeleteModal
        task={deletingTask}
        onCancel={() => setDeletingTask(null)}
        onConfirm={() => {
          // TODO(TV1): gọi deleteTask(task.id) rồi reload tasks & stats
          setDeletingTask(null);
        }}
      />
    </div>
  );
}
