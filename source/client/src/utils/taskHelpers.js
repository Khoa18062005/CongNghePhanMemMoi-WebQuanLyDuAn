/**
 * Các hàm tiện ích dùng chung ở Client (chuẩn JS/Web API, không phụ thuộc thư viện ngoài).
 */

export const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

export const PRIORITY_META = {
  Low: {
    value: "Low",
    label: "Low",
    viLabel: "Thấp",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-700",
    dotClass: "bg-sky-500",
    activeButtonClass: "border-sky-500 bg-sky-50 text-sky-700 ring-1 ring-sky-500",
  },
  Medium: {
    value: "Medium",
    label: "Medium",
    viLabel: "Trung bình",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
    activeButtonClass:
      "border-amber-500 bg-amber-50 text-amber-700 ring-1 ring-amber-500",
  },
  High: {
    value: "High",
    label: "High",
    viLabel: "Cao",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
    activeButtonClass:
      "border-rose-500 bg-rose-50 text-rose-700 ring-1 ring-rose-500",
  },
};

export const FILTER_OPTIONS = [
  { value: "all", label: "Tất cả", statKey: "total" },
  { value: "incomplete", label: "Chưa hoàn thành", statKey: "incomplete" },
  { value: "completed", label: "Đã hoàn thành", statKey: "completed" },
  { value: "high", label: "Ưu tiên cao", statKey: null },
  { value: "overdue", label: "Quá hạn", statKey: "overdue" },
];

const dateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/**
 * Định dạng chuỗi ISO thành "DD/MM/YYYY HH:mm" theo múi giờ địa phương.
 */
export function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

function pad2(num) {
  return String(num).padStart(2, "0");
}

/**
 * Chuyển ISO string / Date -> chuỗi "YYYY-MM-DDTHH:mm" theo giờ địa phương
 * dùng cho <input type="datetime-local" />.
 */
export function toDateTimeLocalValue(isoOrDate) {
  if (!isoOrDate) return "";
  const date = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Chuyển giá trị từ <input type="datetime-local" /> ("YYYY-MM-DDTHH:mm") -> ISO 8601 UTC string.
 * Parse tường minh theo giờ địa phương để hoạt động ổn định trên cả Safari và Chrome.
 * Trả về null nếu không hợp lệ.
 */
export function fromDateTimeLocalValue(localValue) {
  if (!localValue || typeof localValue !== "string") return null;
  const trimmed = localValue.trim();
  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/
  );

  let parsed;
  if (match) {
    const [, year, month, day, hour, minute, second = "0"] = match;
    parsed = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second)
    );
  } else {
    parsed = new Date(trimmed);
  }

  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

/**
 * Quy tắc quá hạn thống nhất theo ADR-003:
 * isCompleted === false && deadline < now.
 */
export function isTaskOverdue(task) {
  if (!task || task.isCompleted) return false;
  if (typeof task.isOverdue === "boolean") {
    return task.isOverdue;
  }
  const deadline = new Date(task.deadline);
  if (Number.isNaN(deadline.getTime())) return false;
  return deadline < new Date();
}

/**
 * Trả về metadata màu sắc của mức độ ưu tiên.
 */
export function getPriorityMeta(priority) {
  return PRIORITY_META[priority] || PRIORITY_META.Medium;
}

/**
 * Suy ra trạng thái hiển thị của 1 task (Đã hoàn thành | Quá hạn | Chưa hoàn thành).
 */
export function getTaskStatusMeta(task) {
  if (task?.isCompleted) {
    return {
      key: "completed",
      label: "Đã hoàn thành",
      badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dotClass: "bg-emerald-500",
    };
  }
  if (isTaskOverdue(task)) {
    return {
      key: "overdue",
      label: "Quá hạn",
      badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
      dotClass: "bg-rose-500",
    };
  }
  return {
    key: "incomplete",
    label: "Chưa hoàn thành",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  };
}

/**
 * Nhóm danh sách công việc vào Board 3 cột suy ra theo ADR-002:
 * - Chưa hoàn thành: !isCompleted && !isOverdue
 * - Quá hạn: !isCompleted && isOverdue
 * - Đã hoàn thành: isCompleted === true
 */
export function groupTasksForBoard(tasks = []) {
  const columns = {
    incomplete: [],
    overdue: [],
    completed: [],
  };

  for (const task of tasks) {
    if (task.isCompleted) {
      columns.completed.push(task);
    } else if (isTaskOverdue(task)) {
      columns.overdue.push(task);
    } else {
      columns.incomplete.push(task);
    }
  }

  return columns;
}
