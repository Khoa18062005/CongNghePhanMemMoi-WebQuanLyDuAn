import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import mongoose from "mongoose";
import app from "../src/app.js";
import { errorHandler } from "../src/middlewares/error.middleware.js";
import Task from "../src/models/Task.js";

/**
 * In-memory backing store mô phỏng MongoDB cho Mongoose Model `Task`
 * giúp kiểm thử toàn bộ Express routes, validation, transform, filter, sort và error handling
 * mà không cần phụ thuộc kết nối MongoDB Atlas bên ngoài.
 */
function createInMemoryTaskStore() {
  let docs = [];

  function matchesQuery(doc, query = {}) {
    if (query.isCompleted !== undefined && doc.isCompleted !== query.isCompleted) {
      return false;
    }
    if (query.priority !== undefined && doc.priority !== query.priority) {
      return false;
    }
    if (query.deadline && query.deadline.$lt instanceof Date) {
      if (!(doc.deadline < query.deadline.$lt)) {
        return false;
      }
    }
    if (query.title && query.title.$regex !== undefined) {
      const regex = new RegExp(query.title.$regex, query.title.$options || "");
      if (!regex.test(doc.title)) {
        return false;
      }
    }
    return true;
  }

  function hydrate(doc) {
    doc.save = async function saveMock() {
      const validationError = doc.validateSync();
      if (validationError) throw validationError;
      const idx = docs.findIndex((item) => item._id.equals(doc._id));
      if (idx === -1) {
        docs.push(doc);
      } else {
        docs[idx] = doc;
      }
      return doc;
    };
    return doc;
  }

  return {
    reset() {
      docs = [];
    },
    seed(rawDoc) {
      const doc = hydrate(new Task(rawDoc));
      const err = doc.validateSync();
      if (err) throw err;
      docs.push(doc);
      return doc;
    },
    install() {
      const originals = {
        find: Task.find,
        countDocuments: Task.countDocuments,
        create: Task.create,
        findById: Task.findById,
        findByIdAndUpdate: Task.findByIdAndUpdate,
        findByIdAndDelete: Task.findByIdAndDelete,
      };

      Task.find = (query = {}) => ({
        sort(sortSpec = {}) {
          const filtered = docs.filter((doc) => matchesQuery(doc, query));
          if (sortSpec.createdAt === -1) {
            filtered.sort((a, b) => b.createdAt - a.createdAt);
          } else if (sortSpec.createdAt === 1) {
            filtered.sort((a, b) => a.createdAt - b.createdAt);
          }
          return Promise.resolve(filtered);
        },
      });

      Task.countDocuments = async (query = {}) =>
        docs.filter((doc) => matchesQuery(doc, query)).length;

      Task.create = async (data) => {
        const doc = hydrate(new Task(data));
        const validationError = doc.validateSync();
        if (validationError) throw validationError;
        docs.push(doc);
        return doc;
      };

      Task.findById = async (id) => {
        const found = docs.find((doc) => doc._id.toString() === String(id));
        return found || null;
      };

      Task.findByIdAndUpdate = async (id, updateData, options = {}) => {
        const found = docs.find((doc) => doc._id.toString() === String(id));
        if (!found) return null;

        for (const [key, value] of Object.entries(updateData)) {
          found[key] = value;
        }

        if (options.runValidators) {
          const validationError = found.validateSync();
          if (validationError) throw validationError;
        }

        return found;
      };

      Task.findByIdAndDelete = async (id) => {
        const idx = docs.findIndex((doc) => doc._id.toString() === String(id));
        if (idx === -1) return null;
        const [removed] = docs.splice(idx, 1);
        return removed;
      };

      return () => {
        Object.assign(Task, originals);
      };
    },
  };
}

describe("Task Model (Schema, toJSON, Indexes)", () => {
  it("khai báo đủ 3 index theo API_CONTRACT.md", () => {
    const indexes = Task.schema.indexes().map(([spec]) => spec);
    assert.deepEqual(indexes, [
      { isCompleted: 1, deadline: 1 },
      { priority: 1 },
      { createdAt: -1 },
    ]);
  });

  it("chuyển _id -> id, ẩn __v và tính đúng isOverdue", () => {
    const pastTask = new Task({
      title: "Quá hạn",
      deadline: new Date(Date.now() - 3600_000),
      priority: "High",
      isCompleted: false,
    });
    const pastJson = pastTask.toJSON();
    assert.equal(typeof pastJson.id, "string");
    assert.equal(pastJson._id, undefined);
    assert.equal(pastJson.__v, undefined);
    assert.equal(pastJson.isOverdue, true);

    const completedPastTask = new Task({
      title: "Đã hoàn thành dù deadline quá khứ",
      deadline: new Date(Date.now() - 3600_000),
      priority: "Low",
      isCompleted: true,
    });
    assert.equal(completedPastTask.toJSON().isOverdue, false);

    const futureTask = new Task({
      title: "Chưa đến hạn",
      deadline: new Date(Date.now() + 3600_000),
    });
    assert.equal(futureTask.toJSON().priority, "Medium");
    assert.equal(futureTask.toJSON().isOverdue, false);
  });
});

describe("Error Middleware (CastError, ValidationError, 500)", () => {
  function createMockRes() {
    return {
      statusCode: null,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
  }

  it("xử lý CastError ObjectId -> 400", () => {
    const res = createMockRes();
    const castErr = new mongoose.Error.CastError("ObjectId", "bad-id", "_id");
    errorHandler(castErr, {}, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Mã công việc (id) không hợp lệ");
  });

  it("xử lý Mongoose ValidationError -> 400 kèm mảng errors", () => {
    const res = createMockRes();
    const invalidTask = new Task({ priority: "Invalid" });
    const validationErr = invalidTask.validateSync();
    errorHandler(validationErr, {}, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length >= 2);
  });

  it("xử lý lỗi không xác định -> 500", () => {
    const res = createMockRes();
    const origError = console.error;
    console.error = () => {};
    try {
      errorHandler(new Error("Unexpected crash"), {}, res, () => {});
    } finally {
      console.error = origError;
    }

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
      success: false,
      message: "Lỗi máy chủ nội bộ",
    });
  });
});

describe("Todo App REST API", () => {
  const store = createInMemoryTaskStore();
  let restoreModel;
  let server;
  let baseUrl;

  before(async () => {
    restoreModel = store.install();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    restoreModel();
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    store.reset();
  });

  it("GET /api/health trả về 200 OK đúng cấu trúc", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "ok");
    assert.equal(typeof body.data.database, "string");
    assert.equal(typeof body.data.timestamp, "string");
  });

  it("POST /api/tasks tạo mới thành công (201) và mặc định priority=Medium, isCompleted=false", async () => {
    const deadline = new Date(Date.now() + 86_400_000).toISOString();
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "  Hoàn thành API backend  ",
        description: "  Kiểm thử đầy đủ CRUD  ",
        deadline,
        isCompleted: true, // không được phép ép true khi tạo mới
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.message, "Tạo công việc thành công");
    assert.equal(body.data.title, "Hoàn thành API backend");
    assert.equal(body.data.description, "Kiểm thử đầy đủ CRUD");
    assert.equal(body.data.priority, "Medium");
    assert.equal(body.data.isCompleted, false);
    assert.equal(body.data.isOverdue, false);
    assert.equal(typeof body.data.id, "string");
    assert.equal(body.data._id, undefined);
  });

  it("POST /api/tasks từ chối dữ liệu không hợp lệ với 400 và mảng errors", async () => {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "   ",
        deadline: "not-a-date",
        priority: "Urgent",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.ok(Array.isArray(body.errors));
    assert.equal(body.errors.length, 3);
  });

  it("POST /api/tasks từ chối deadline dạng boolean với 400", async () => {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Task hợp lệ",
        deadline: true,
        priority: "Low",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });

  it("GET /api/tasks hỗ trợ đủ 5 filter, search (kể cả ký tự regex) và sắp xếp createdAt giảm dần", async () => {
    const now = Date.now();
    store.seed({
      title: "Báo cáo (tuần 1)",
      deadline: new Date(now + 86_400_000),
      priority: "Low",
      isCompleted: true,
      createdAt: new Date(now - 3000),
    });
    store.seed({
      title: "Fix bug ưu tiên cao",
      deadline: new Date(now - 86_400_000),
      priority: "High",
      isCompleted: false,
      createdAt: new Date(now - 2000),
    });
    store.seed({
      title: "Viết tài liệu báo cáo [v2]",
      deadline: new Date(now + 172_800_000),
      priority: "High",
      isCompleted: false,
      createdAt: new Date(now - 1000),
    });

    // all + sort createdAt desc
    const allRes = await (await fetch(`${baseUrl}/api/tasks`)).json();
    assert.equal(allRes.data.length, 3);
    assert.equal(allRes.data[0].title, "Viết tài liệu báo cáo [v2]");
    assert.equal(allRes.data[2].title, "Báo cáo (tuần 1)");

    // completed
    const compRes = await (
      await fetch(`${baseUrl}/api/tasks?filter=completed`)
    ).json();
    assert.equal(compRes.data.length, 1);
    assert.equal(compRes.data[0].isCompleted, true);

    // incomplete
    const incRes = await (
      await fetch(`${baseUrl}/api/tasks?filter=incomplete`)
    ).json();
    assert.equal(incRes.data.length, 2);

    // high
    const highRes = await (
      await fetch(`${baseUrl}/api/tasks?filter=high`)
    ).json();
    assert.equal(highRes.data.length, 2);

    // overdue
    const overdueRes = await (
      await fetch(`${baseUrl}/api/tasks?filter=overdue`)
    ).json();
    assert.equal(overdueRes.data.length, 1);
    assert.equal(overdueRes.data[0].title, "Fix bug ưu tiên cao");
    assert.equal(overdueRes.data[0].isOverdue, true);

    // search + regex special chars
    const searchRes = await (
      await fetch(
        `${baseUrl}/api/tasks?filter=all&search=${encodeURIComponent("(tuần 1)")}`
      )
    ).json();
    assert.equal(searchRes.data.length, 1);
    assert.equal(searchRes.data[0].title, "Báo cáo (tuần 1)");

    // invalid filter -> 400
    const badFilter = await fetch(`${baseUrl}/api/tasks?filter=unknown`);
    assert.equal(badFilter.status, 400);
  });

  it("GET /api/tasks/stats trả đúng 4 chỉ số total, completed, incomplete, overdue", async () => {
    const now = Date.now();
    store.seed({
      title: "Done quá khứ",
      deadline: new Date(now - 10_000),
      isCompleted: true,
    });
    store.seed({
      title: "Chưa xong quá hạn",
      deadline: new Date(now - 10_000),
      isCompleted: false,
    });
    store.seed({
      title: "Chưa xong còn hạn",
      deadline: new Date(now + 100_000),
      isCompleted: false,
    });

    const res = await fetch(`${baseUrl}/api/tasks/stats`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, {
      success: true,
      data: {
        total: 3,
        completed: 1,
        incomplete: 2,
        overdue: 1,
      },
    });
  });

  it("PUT /api/tasks/:id chỉ cập nhật 4 trường cho phép, xử lý 400 và 404", async () => {
    const originalCreatedAt = new Date("2026-12-01T00:00:00.000Z");
    const task = store.seed({
      title: "Cũ",
      description: "Mô tả cũ",
      deadline: new Date("2026-12-28T10:00:00.000Z"),
      priority: "Low",
      isCompleted: false,
      createdAt: originalCreatedAt,
    });

    const res = await fetch(`${baseUrl}/api/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Mới",
        description: "Mô tả mới",
        deadline: "2026-12-31T12:00:00.000Z",
        priority: "High",
        createdAt: "2020-01-01T00:00:00.000Z",
        isCompleted: true,
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.data.title, "Mới");
    assert.equal(body.data.description, "Mô tả mới");
    assert.equal(body.data.priority, "High");
    assert.equal(body.data.createdAt, originalCreatedAt.toISOString());
    assert.equal(body.data.isCompleted, false);

    // Invalid id -> 400
    const badIdRes = await fetch(`${baseUrl}/api/tasks/not-an-object-id`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Mới",
        deadline: "2026-12-31T12:00:00.000Z",
        priority: "Medium",
      }),
    });
    assert.equal(badIdRes.status, 400);

    // Non-existent id -> 404
    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await fetch(`${baseUrl}/api/tasks/${missingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Mới",
        deadline: "2026-12-31T12:00:00.000Z",
        priority: "Medium",
      }),
    });
    assert.equal(notFoundRes.status, 404);
  });

  it("PATCH /api/tasks/:id/toggle đảo trạng thái 2 chiều và cập nhật isOverdue", async () => {
    const task = store.seed({
      title: "Task quá hạn",
      deadline: new Date(Date.now() - 60_000),
      isCompleted: false,
    });

    // false -> true (không còn quá hạn)
    const first = await fetch(`${baseUrl}/api/tasks/${task.id}/toggle`, {
      method: "PATCH",
    });
    const firstBody = await first.json();
    assert.equal(first.status, 200);
    assert.equal(firstBody.data.isCompleted, true);
    assert.equal(firstBody.data.isOverdue, false);

    // true -> false (trở lại quá hạn)
    const second = await fetch(`${baseUrl}/api/tasks/${task.id}/toggle`, {
      method: "PATCH",
    });
    const secondBody = await second.json();
    assert.equal(second.status, 200);
    assert.equal(secondBody.data.isCompleted, false);
    assert.equal(secondBody.data.isOverdue, true);

    // Invalid id -> 400
    const badId = await fetch(`${baseUrl}/api/tasks/invalid/toggle`, {
      method: "PATCH",
    });
    assert.equal(badId.status, 400);

    // Not found -> 404
    const missingId = new mongoose.Types.ObjectId().toString();
    const notFound = await fetch(`${baseUrl}/api/tasks/${missingId}/toggle`, {
      method: "PATCH",
    });
    assert.equal(notFound.status, 404);
  });

  it("DELETE /api/tasks/:id xóa công việc và xử lý 400/404", async () => {
    const task = store.seed({
      title: "Sắp xóa",
      deadline: new Date(Date.now() + 60_000),
    });

    const res = await fetch(`${baseUrl}/api/tasks/${task.id}`, {
      method: "DELETE",
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, {
      success: true,
      message: "Đã xóa công việc",
      data: { id: task.id },
    });

    // Xóa lần 2 -> 404
    const second = await fetch(`${baseUrl}/api/tasks/${task.id}`, {
      method: "DELETE",
    });
    assert.equal(second.status, 404);

    // Invalid id -> 400
    const badId = await fetch(`${baseUrl}/api/tasks/123`, {
      method: "DELETE",
    });
    assert.equal(badId.status, 400);
  });

  it("Xử lý JSON lỗi (400), route không tồn tại (404) và CORS không hợp lệ (403)", async () => {
    const badJson = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    assert.equal(badJson.status, 400);

    const unknownRoute = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(unknownRoute.status, 404);

    const badCors = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "https://evil.example.com" },
    });
    assert.equal(badCors.status, 403);
  });
});
