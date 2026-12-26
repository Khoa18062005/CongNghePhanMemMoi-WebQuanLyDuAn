/**
 * Lớp gọi API kết nối tới Backend theo API_CONTRACT.md.
 * Đọc Base URL từ biến môi trường VITE_API_URL (xem client/.env.example).
 */

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

/**
 * Helper dùng chung cho native `fetch`.
 * Tự động parse JSON và ném Error (kèm status và errors[]) khi response không ok.
 */
async function request(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch (err) {
    if (err.name === "AbortError") {
      throw err;
    }
    const networkError = new Error(
      "Không thể kết nối tới máy chủ. Vui lòng kiểm tra Backend hoặc mạng."
    );
    networkError.isNetworkError = true;
    throw networkError;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok || payload?.success === false) {
    const error = new Error(
      payload?.message || `Yêu cầu thất bại (${response.status})`
    );
    error.status = response.status;
    if (Array.isArray(payload?.errors)) {
      error.errors = payload.errors;
    }
    throw error;
  }

  return payload;
}

/**
 * GET /api/health
 */
export async function checkHealth(options = {}) {
  return request("/health", options);
}

/**
 * GET /api/tasks?filter=all|completed|incomplete|high|overdue&search=<keyword>
 */
export async function fetchTasks(
  { filter = "all", search = "" } = {},
  options = {}
) {
  const params = new URLSearchParams();
  if (filter && filter !== "all") {
    params.set("filter", filter);
  }
  const trimmedSearch = typeof search === "string" ? search.trim() : "";
  if (trimmedSearch) {
    params.set("search", trimmedSearch);
  }

  const query = params.toString();
  return request(`/tasks${query ? `?${query}` : ""}`, options);
}

/**
 * GET /api/tasks/stats
 */
export async function fetchTaskStats(options = {}) {
  return request("/tasks/stats", options);
}

/**
 * POST /api/tasks — body: { title, description, deadline, priority }
 */
export async function createTask(taskData) {
  return request("/tasks", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
}

/**
 * PUT /api/tasks/:id — body: { title, description, deadline, priority }
 */
export async function updateTask(id, taskData) {
  return request(`/tasks/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(taskData),
  });
}

/**
 * PATCH /api/tasks/:id/toggle
 */
export async function toggleTask(id) {
  return request(`/tasks/${encodeURIComponent(id)}/toggle`, {
    method: "PATCH",
  });
}

/**
 * DELETE /api/tasks/:id
 */
export async function deleteTask(id) {
  return request(`/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
