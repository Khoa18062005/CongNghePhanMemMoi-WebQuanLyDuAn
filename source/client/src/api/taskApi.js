/**
 * Lớp gọi API kết nối tới Backend theo API_CONTRACT.md.
 * Đọc Base URL từ biến môi trường VITE_API_URL (xem client/.env.example).
 */

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

/**
 * Helper dùng chung cho native `fetch`.
 * Tự động parse JSON và ném Error khi response không ok (4xx / 5xx).
 */
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message || `Yêu cầu thất bại (${response.status})`);
  }

  return payload;
}

export async function checkHealth() {
  return request("/health");
}

// TODO(TV1): GET /api/tasks?filter=...&search=...
export async function fetchTasks({ filter = "all", search = "" } = {}) {
  const params = new URLSearchParams();
  if (filter && filter !== "all") params.set("filter", filter);
  if (search.trim()) params.set("search", search.trim());
  const query = params.toString();
  return request(`/tasks${query ? `?${query}` : ""}`);
}

// TODO(TV1): GET /api/tasks/stats
export async function fetchTaskStats() {
  return request("/tasks/stats");
}

// TODO(TV1): POST /api/tasks — body: { title, description, deadline, priority }
export async function createTask(taskData) {
  return request("/tasks", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
}

// TODO(TV1): PUT /api/tasks/:id — body: { title, description, deadline, priority }
export async function updateTask(id, taskData) {
  return request(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(taskData),
  });
}

// TODO(TV1): PATCH /api/tasks/:id/toggle
export async function toggleTask(id) {
  return request(`/tasks/${id}/toggle`, {
    method: "PATCH",
  });
}

// TODO(TV1): DELETE /api/tasks/:id
export async function deleteTask(id) {
  return request(`/tasks/${id}`, {
    method: "DELETE",
  });
}
