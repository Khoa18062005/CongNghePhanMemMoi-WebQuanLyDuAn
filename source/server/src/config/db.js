import mongoose from "mongoose";

/**
 * Kết nối tới MongoDB Atlas bằng biến môi trường MONGODB_URI.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn(
      "[DB] Chưa cấu hình MONGODB_URI trong .env — Server chạy ở chế độ chưa kết nối Database."
    );
    return;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[DB] Đã kết nối MongoDB: ${conn.connection.host}`);
  } catch (error) {
    console.error("[DB] Kết nối MongoDB thất bại:", error.message);
    process.exit(1);
  }
}
