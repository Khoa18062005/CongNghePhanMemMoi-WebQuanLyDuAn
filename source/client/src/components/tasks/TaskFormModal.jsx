import { useEffect, useRef, useState } from "react";
import {
  PRIORITY_META,
  PRIORITY_OPTIONS,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from "../../utils/taskHelpers.js";

function buildQuickDeadline(daysOffset, hour, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hour, minute, 0, 0);
  return toDateTimeLocalValue(date);
}

/**
 * Giá trị deadline mặc định thật khi mở form tạo mới.
 * Tránh lỗi trên Safari khi <input type="datetime-local" value="" /> hiển thị ngày giờ giả
 * nhưng giá trị DOM thực chất vẫn là chuỗi rỗng.
 */
function buildDefaultDeadline() {
  const now = new Date();
  const todayEvening = new Date(now);
  todayEvening.setHours(18, 0, 0, 0);
  if (todayEvening > now) {
    return toDateTimeLocalValue(todayEvening);
  }
  return buildQuickDeadline(1, 17, 0);
}

/**
 * Modal dùng chung cho Chức năng 1 (Thêm công việc) & Chức năng 3 (Cập nhật công việc).
 */
export default function TaskFormModal({
  isOpen,
  editingTask,
  onClose,
  onSubmit,
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverErrors, setServerErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const deadlineInputRef = useRef(null);

  const isEditMode = Boolean(editingTask);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title || "");
      setDescription(editingTask.description || "");
      setDeadline(toDateTimeLocalValue(editingTask.deadline));
      setPriority(
        PRIORITY_OPTIONS.includes(editingTask.priority)
          ? editingTask.priority
          : "Medium"
      );
    } else {
      setTitle("");
      setDescription("");
      setDeadline(buildDefaultDeadline());
      setPriority("Medium");
    }

    setFieldErrors({});
    setServerErrors([]);
    setIsSubmitting(false);
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const validateClient = (currentDeadline) => {
    const errors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      errors.title = "Tên công việc không được để trống";
    } else if (trimmedTitle.length > 150) {
      errors.title = "Tên công việc tối đa 150 ký tự";
    }

    if (trimmedDescription.length > 2000) {
      errors.description = "Mô tả tối đa 2000 ký tự";
    }

    if (!currentDeadline.trim()) {
      errors.deadline = "Hạn hoàn thành không được để trống";
    } else if (!fromDateTimeLocalValue(currentDeadline)) {
      errors.deadline = "Hạn hoàn thành phải là ngày giờ hợp lệ";
    }

    if (!PRIORITY_OPTIONS.includes(priority)) {
      errors.priority = "Mức độ ưu tiên phải là Low, Medium hoặc High";
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerErrors([]);

    // Đọc đồng bộ từ DOM ref đề phòng Safari chưa kịp bắn onChange khi người dùng vừa chỉnh giờ
    const effectiveDeadline =
      deadlineInputRef.current?.value || deadline || "";
    if (effectiveDeadline !== deadline) {
      setDeadline(effectiveDeadline);
    }

    const errors = validateClient(effectiveDeadline);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const isoDeadline = fromDateTimeLocalValue(effectiveDeadline);
    if (!isoDeadline) {
      setFieldErrors({ deadline: "Hạn hoàn thành phải là ngày giờ hợp lệ" });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        deadline: isoDeadline,
        priority,
      });
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        setServerErrors(err.errors);
      } else {
        setServerErrors([err.message || "Không thể lưu công việc"]);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="task-form-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEditMode ? "Cập nhật công việc" : "Thêm công việc mới"}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditMode
                ? "Chỉnh sửa thông tin chi tiết, hạn hoàn thành và mức độ ưu tiên."
                : "Điền đầy đủ thông tin để lưu công việc vào hệ thống."}
            </p>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {serverErrors.length > 0 && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              <p className="font-semibold">Không thể lưu công việc:</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {serverErrors.map((msg, idx) => (
                  <li key={idx}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Title */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="task-title"
                className="text-sm font-medium text-slate-700"
              >
                Tên công việc <span className="text-rose-600">*</span>
              </label>
              <span className="text-xs text-slate-400">
                {title.trim().length}/150
              </span>
            </div>
            <input
              id="task-title"
              type="text"
              maxLength={150}
              value={title}
              disabled={isSubmitting}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="Ví dụ: Hoàn thành giao diện Todo App"
              autoFocus
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:ring-2 focus:outline-none disabled:bg-slate-50 ${
                fieldErrors.title
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20"
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="task-description"
                className="text-sm font-medium text-slate-700"
              >
                Mô tả
              </label>
              <span className="text-xs text-slate-400">
                {description.trim().length}/2000
              </span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              maxLength={2000}
              value={description}
              disabled={isSubmitting}
              onChange={(e) => {
                setDescription(e.target.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    description: undefined,
                  }));
                }
              }}
              placeholder="Ghi chú chi tiết nội dung công việc (không bắt buộc)..."
              className={`w-full resize-none rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:ring-2 focus:outline-none disabled:bg-slate-50 ${
                fieldErrors.description
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20"
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* Deadline */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="task-deadline"
                className="text-sm font-medium text-slate-700"
              >
                Hạn hoàn thành <span className="text-rose-600">*</span>
              </label>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setDeadline(buildQuickDeadline(0, 18, 0));
                    setFieldErrors((prev) => ({ ...prev, deadline: undefined }));
                  }}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200"
                >
                  Hôm nay 18:00
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setDeadline(buildQuickDeadline(1, 17, 0));
                    setFieldErrors((prev) => ({ ...prev, deadline: undefined }));
                  }}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200"
                >
                  Ngày mai 17:00
                </button>
              </div>
            </div>

            <input
              ref={deadlineInputRef}
              id="task-deadline"
              type="datetime-local"
              value={deadline}
              disabled={isSubmitting}
              onChange={(e) => {
                setDeadline(e.target.value);
                if (fieldErrors.deadline) {
                  setFieldErrors((prev) => ({ ...prev, deadline: undefined }));
                }
              }}
              onInput={(e) => {
                setDeadline(e.target.value);
                if (fieldErrors.deadline) {
                  setFieldErrors((prev) => ({ ...prev, deadline: undefined }));
                }
              }}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 transition focus:ring-2 focus:outline-none disabled:bg-slate-50 ${
                fieldErrors.deadline
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20"
              }`}
            />
            {fieldErrors.deadline && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.deadline}
              </p>
            )}
          </div>

          {/* Priority */}
          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Mức độ ưu tiên <span className="text-rose-600">*</span>
            </span>
            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Mức độ ưu tiên">
              {PRIORITY_OPTIONS.map((level) => {
                const meta = PRIORITY_META[level];
                const isSelected = priority === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isSubmitting}
                    onClick={() => setPriority(level)}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition disabled:opacity-60 ${
                      isSelected
                        ? meta.activeButtonClass
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                    <span>{meta.label}</span>
                    <span className="hidden text-xs opacity-75 sm:inline">
                      ({meta.viLabel})
                    </span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.priority && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.priority}
              </p>
            )}
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting && (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              )}
              <span>
                {isSubmitting
                  ? "Đang lưu..."
                  : isEditMode
                    ? "Lưu thay đổi"
                    : "Tạo công việc"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
