/**
 * Khu vực thống kê 4 chỉ số (Chức năng 7):
 * Tổng số công việc | Đã hoàn thành | Chưa hoàn thành | Quá hạn.
 *
 * TODO(TV1):
 * - Kết nối dữ liệu thật từ `GET /api/tasks/stats`.
 * - Bổ sung màu nhấn / icon trực quan và skeleton khi đang tải.
 */
export default function StatsBar({ stats }) {
  const cards = [
    { label: "Tổng công việc", value: stats.total },
    { label: "Đã hoàn thành", value: stats.completed },
    { label: "Chưa hoàn thành", value: stats.incomplete },
    { label: "Quá hạn", value: stats.overdue },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
        >
          <p className="text-sm text-slate-500">{card.label}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{card.value}</p>
        </div>
      ))}
    </section>
  );
}
