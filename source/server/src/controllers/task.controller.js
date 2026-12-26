import mongoose from "mongoose";
import { createHttpError } from "../middlewares/error.middleware.js";
import Task, { TASK_PRIORITIES } from "../models/Task.js";

const VALID_FILTERS = ["all", "completed", "incomplete", "high", "overdue"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function assertValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(400, "Mã công việc (id) không hợp lệ");
  }
}

function parseDeadline(value) {
  if (value === undefined || value === null) {
    return { error: "Hạn hoàn thành không được để trống" };
  }

  if (typeof value === "string" && value.trim() === "") {
    return { error: "Hạn hoàn thành không được để trống" };
  }

  if (
    typeof value !== "string" &&
    typeof value !== "number" &&
    !(value instanceof Date)
  ) {
    return { error: "Hạn hoàn thành phải là ngày giờ hợp lệ" };
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return { error: "Hạn hoàn thành phải là ngày giờ hợp lệ" };
  }

  return { value: parsed };
}

function validateTaskPayload(body, { isUpdate = false } = {}) {
  const input = body && typeof body === "object" ? body : {};
  const errors = [];

  // Validate title
  let cleanTitle;
  if (typeof input.title !== "string" || input.title.trim().length === 0) {
    errors.push("Tên công việc không được để trống");
  } else {
    cleanTitle = input.title.trim();
    if (cleanTitle.length > 150) {
      errors.push("Tên công việc tối đa 150 ký tự");
    }
  }

  // Validate description
  let cleanDescription;
  if (input.description !== undefined && input.description !== null) {
    if (typeof input.description !== "string") {
      errors.push("Mô tả phải là chuỗi ký tự");
    } else {
      cleanDescription = input.description.trim();
      if (cleanDescription.length > 2000) {
        errors.push("Mô tả tối đa 2000 ký tự");
      }
    }
  } else if (!isUpdate || input.description === null) {
    cleanDescription = "";
  }

  // Validate deadline
  const parsedDeadline = parseDeadline(input.deadline);
  if (parsedDeadline.error) {
    errors.push(parsedDeadline.error);
  }

  // Validate priority
  let cleanPriority;
  if (input.priority === undefined) {
    if (!isUpdate) {
      cleanPriority = "Medium";
    }
  } else if (
    typeof input.priority !== "string" ||
    !TASK_PRIORITIES.includes(input.priority)
  ) {
    errors.push("Mức độ ưu tiên phải là Low, Medium hoặc High");
  } else {
    cleanPriority = input.priority;
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors[0], errors);
  }

  const payload = {
    title: cleanTitle,
    deadline: parsedDeadline.value,
  };

  if (cleanDescription !== undefined) {
    payload.description = cleanDescription;
  }

  if (cleanPriority !== undefined) {
    payload.priority = cleanPriority;
  }

  return payload;
}

/**
 * GET /api/tasks?filter=all|completed|incomplete|high|overdue&search=<keyword>
 */
export async function getTasks(req, res, next) {
  try {
    const rawFilter = req.query.filter;
    const filter =
      rawFilter === undefined || rawFilter === ""
        ? "all"
        : String(rawFilter).trim();

    if (!VALID_FILTERS.includes(filter)) {
      throw createHttpError(400, "Giá trị bộ lọc không hợp lệ", [
        `filter phải là một trong: ${VALID_FILTERS.join(", ")}`,
      ]);
    }

    const query = {};

    switch (filter) {
      case "completed":
        query.isCompleted = true;
        break;
      case "incomplete":
        query.isCompleted = false;
        break;
      case "high":
        query.priority = "High";
        break;
      case "overdue":
        query.isCompleted = false;
        query.deadline = { $lt: new Date() };
        break;
      case "all":
      default:
        break;
    }

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    if (search) {
      query.title = {
        $regex: escapeRegex(search),
        $options: "i",
      };
    }

    const tasks = await Task.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/tasks/stats
 */
export async function getTaskStats(_req, res, next) {
  try {
    const now = new Date();

    const [total, completed, incomplete, overdue] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ isCompleted: true }),
      Task.countDocuments({ isCompleted: false }),
      Task.countDocuments({ isCompleted: false, deadline: { $lt: now } }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        completed,
        incomplete,
        overdue,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/tasks
 */
export async function createTask(req, res, next) {
  try {
    const payload = validateTaskPayload(req.body, { isUpdate: false });
    const createdTask = await Task.create(payload);

    res.status(201).json({
      success: true,
      message: "Tạo công việc thành công",
      data: createdTask,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/tasks/:id
 */
export async function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const payload = validateTaskPayload(req.body, { isUpdate: true });

    const updatedTask = await Task.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      throw createHttpError(404, "Không tìm thấy công việc");
    }

    res.status(200).json({
      success: true,
      message: "Cập nhật công việc thành công",
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/tasks/:id/toggle
 */
export async function toggleTask(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const task = await Task.findById(id);
    if (!task) {
      throw createHttpError(404, "Không tìm thấy công việc");
    }

    task.isCompleted = !task.isCompleted;
    await task.save();

    res.status(200).json({
      success: true,
      message: "Cập nhật trạng thái công việc thành công",
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/tasks/:id
 */
export async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id);

    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) {
      throw createHttpError(404, "Không tìm thấy công việc");
    }

    res.status(200).json({
      success: true,
      message: "Đã xóa công việc",
      data: {
        id: deletedTask._id.toString(),
      },
    });
  } catch (error) {
    next(error);
  }
}
