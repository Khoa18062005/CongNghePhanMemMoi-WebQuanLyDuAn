import { useCallback, useEffect, useState } from "react";
import {
  createTask,
  deleteTask,
  fetchTasks,
  fetchTaskStats,
  toggleTask,
  updateTask,
} from "./api/taskApi.js";
import Toast from "./components/common/Toast.jsx";
import Header from "./components/layout/Header.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import StatsBar from "./components/stats/StatsBar.jsx";
import DeleteModal from "./components/tasks/DeleteModal.jsx";
import FilterBar from "./components/tasks/FilterBar.jsx";
import TaskFormModal from "./components/tasks/TaskFormModal.jsx";
import TaskList from "./components/tasks/TaskList.jsx";

const EMPTY_STATS = {
  total: 0,
  completed: 0,
  incomplete: 0,
  overdue: 0,
};

/**
 * Component gốc điều phối toàn bộ giao diện Todo App (F1–F7).
 */
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);

  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [tasksError, setTasksError] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [deletingTask, setDeletingTask] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [togglingTaskId, setTogglingTaskId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  // Tự động đóng toast sau 3.5 giây
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Debounce từ khóa tìm kiếm 300ms trước khi gọi API GET /api/tasks?search=...
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadTasks = useCallback(
    async ({ filter, search, signal, showLoader = true } = {}) => {
      if (showLoader) setIsLoadingTasks(true);
      setTasksError("");

      try {
        const res = await fetchTasks({ filter, search }, { signal });
        setTasks(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (err.name === "AbortError") return;
        setTasksError(err.message || "Không thể tải danh sách công việc");
      } finally {
        if (!signal?.aborted) {
          setIsLoadingTasks(false);
        }
      }
    },
    []
  );

  const loadStats = useCallback(async ({ signal, showLoader = false } = {}) => {
    if (showLoader) setIsLoadingStats(true);
    try {
      const res = await fetchTaskStats({ signal });
      if (res?.data) {
        setStats({
          total: Number(res.data.total) || 0,
          completed: Number(res.data.completed) || 0,
          incomplete: Number(res.data.incomplete) || 0,
          overdue: Number(res.data.overdue) || 0,
        });
      }
    } catch (err) {
      if (err.name === "AbortError") return;
    } finally {
      if (!signal?.aborted) {
        setIsLoadingStats(false);
      }
    }
  }, []);

  // Tải danh sách khi bộ lọc hoặc từ khóa tìm kiếm (đã debounce) thay đổi
  useEffect(() => {
    const controller = new AbortController();
    loadTasks({
      filter: activeFilter,
      search: debouncedSearch,
      signal: controller.signal,
      showLoader: true,
    });
    return () => controller.abort();
  }, [activeFilter, debouncedSearch, loadTasks]);

  // Tải thống kê lần đầu khi mở ứng dụng
  useEffect(() => {
    const controller = new AbortController();
    loadStats({ signal: controller.signal, showLoader: true });
    return () => controller.abort();
  }, [loadStats]);

  // Đồng bộ lại cả danh sách + thống kê sau mỗi thao tác CRUD / Toggle
  const refreshAll = useCallback(async () => {
    await Promise.all([
      loadTasks({
        filter: activeFilter,
        search: debouncedSearch,
        showLoader: false,
      }),
      loadStats({ showLoader: false }),
    ]);
  }, [activeFilter, debouncedSearch, loadTasks, loadStats]);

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

  const handleSubmitForm = async (formData) => {
    if (editingTask) {
      const res = await updateTask(editingTask.id, formData);
      handleCloseForm();
      await refreshAll();
      showToast(res?.message || "Cập nhật công việc thành công");
    } else {
      const res = await createTask(formData);
      handleCloseForm();
      await refreshAll();
      showToast(res?.message || "Tạo công việc thành công");
    }
  };

  const handleToggleTask = async (task) => {
    if (togglingTaskId) return;
    setTogglingTaskId(task.id);
    try {
      const res = await toggleTask(task.id);
      await refreshAll();
      const nextCompleted = res?.data?.isCompleted ?? !task.isCompleted;
      showToast(
        nextCompleted
          ? `Đã hoàn thành "${task.title}"`
          : `Đã chuyển "${task.title}" về chưa hoàn thành`
      );
    } catch (err) {
      showToast(err.message || "Không thể cập nhật trạng thái công việc", "error");
    } finally {
      setTogglingTaskId(null);
    }
  };

  const handleRequestDelete = (task) => {
    setDeleteError("");
    setDeletingTask(task);
  };

  const handleCancelDelete = () => {
    if (isDeleting) return;
    setDeleteError("");
    setDeletingTask(null);
  };

  const handleConfirmDelete = async (task) => {
    setIsDeleting(true);
    setDeleteError("");
    try {
      const res = await deleteTask(task.id);
      setDeletingTask(null);
      await refreshAll();
      showToast(res?.message || "Đã xóa công việc");
    } catch (err) {
      setDeleteError(err.message || "Không thể xóa công việc");
      showToast(err.message || "Không thể xóa công việc", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setActiveFilter("all");
    setSearchQuery("");
    setDebouncedSearch("");
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        stats={stats}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onOpenCreateModal={handleOpenCreate}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
          <StatsBar
            stats={stats}
            isLoading={isLoadingStats}
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
          />

          <FilterBar
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
            stats={stats}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery("")}
            resultCount={tasks.length}
          />

          <TaskList
            tasks={tasks}
            viewMode={viewMode}
            isLoading={isLoadingTasks}
            error={tasksError}
            activeFilter={activeFilter}
            searchQuery={debouncedSearch}
            togglingTaskId={togglingTaskId}
            onToggle={handleToggleTask}
            onEdit={handleOpenEdit}
            onDelete={handleRequestDelete}
            onRetry={() => {
              loadTasks({
                filter: activeFilter,
                search: debouncedSearch,
                showLoader: true,
              });
              loadStats({ showLoader: false });
            }}
            onOpenCreate={handleOpenCreate}
            onResetFilters={handleResetFilters}
          />
        </main>
      </div>

      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        onClose={handleCloseForm}
        onSubmit={handleSubmitForm}
      />

      <DeleteModal
        task={deletingTask}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
