import mongoose from "mongoose";

export const TASK_PRIORITIES = ["Low", "Medium", "High"];

/**
 * Schema Task giữ đúng 7 thuộc tính theo SPEC.md & API_CONTRACT.md:
 * id (_id), title, description, createdAt, deadline, priority, isCompleted.
 */
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Tên công việc không được để trống"],
      trim: true,
      minlength: [1, "Tên công việc không được để trống"],
      maxlength: [150, "Tên công việc tối đa 150 ký tự"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [2000, "Mô tả tối đa 2000 ký tự"],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    deadline: {
      type: Date,
      required: [true, "Hạn hoàn thành không được để trống"],
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: "Mức độ ưu tiên phải là Low, Medium hoặc High",
      },
      default: "Medium",
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    toJSON: {
      transform(_doc, ret) {
        const deadlineDate = ret.deadline ? new Date(ret.deadline) : null;
        const isOverdue =
          ret.isCompleted === false &&
          deadlineDate !== null &&
          !Number.isNaN(deadlineDate.getTime()) &&
          deadlineDate < new Date();

        return {
          id: ret._id.toString(),
          title: ret.title,
          description: ret.description ?? "",
          createdAt: ret.createdAt,
          deadline: ret.deadline,
          priority: ret.priority,
          isCompleted: Boolean(ret.isCompleted),
          isOverdue,
        };
      },
    },
    toObject: {
      transform(_doc, ret) {
        const deadlineDate = ret.deadline ? new Date(ret.deadline) : null;
        const isOverdue =
          ret.isCompleted === false &&
          deadlineDate !== null &&
          !Number.isNaN(deadlineDate.getTime()) &&
          deadlineDate < new Date();

        return {
          id: ret._id.toString(),
          title: ret.title,
          description: ret.description ?? "",
          createdAt: ret.createdAt,
          deadline: ret.deadline,
          priority: ret.priority,
          isCompleted: Boolean(ret.isCompleted),
          isOverdue,
        };
      },
    },
  }
);

// Index hỗ trợ lọc, sắp xếp và thống kê theo API_CONTRACT.md
taskSchema.index({ isCompleted: 1, deadline: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model("Task", taskSchema);

export default Task;
