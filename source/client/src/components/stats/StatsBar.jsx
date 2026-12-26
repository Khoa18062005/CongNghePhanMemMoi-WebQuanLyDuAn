/**
 * Khu vực thống kê 4 chỉ số từ GET /api/tasks/stats (Chức năng 7):
 * Tổng công việc | Đã hoàn thành | Chưa hoàn thành | Quá hạn.
 */
export default function StatsBar({
  stats,
  isLoading,
  activeFilter,
  onSelectFilter,
}) {
  const cards = [
    {
      key: "total",
      filterValue: "all",
      label: "Tổng công việc",
      value: stats.total,
      iconBg: "bg-slate-100 text-slate-700",
      valueClass: "text-slate-900",
      ringClass: "ring-slate-300",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M6 5h10M6 10h10M6 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      key: "completed",
      filterValue: "completed",
      label: "Đã hoàn thành",
      value: stats.completed,
      iconBg: "bg-emerald-50 text-emerald-600",
      valueClass: "text-emerald-700",
      ringClass: "ring-emerald-300",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="10" cy="10" r="7" />
          <path d="M7 10.2l2 2 4-4.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      key: "incomplete",
      filterValue: "incomplete",
      label: "Chưa hoàn thành",
      value: stats.incomplete,
      iconBg: "bg-blue-50 text-blue-600",
      valueClass: "text-blue-700",
      ringClass: "ring-blue-300",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="10" cy="10" r="7" />
          <path d="M10 6.5V10l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      key: "overdue",
      filterValue: "overdue",
      label: "Quá hạn",
      value: stats.overdue,
      iconBg: "bg-rose-50 text-rose-600",
      valueClass: "text-rose-700",
      ringClass: "ring-rose-300",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M10 3.5L17 16H3L10 3.5z" strokeLinejoin="round" />
          <path d="M10 8v3.5M10 14h.01" strokeLinecap="round" />
        </svg>
      ),
    },
  ];

  return (
    <section aria-label="Thống kê công việc" className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      {cards.map((card) => {
        const isSelected = activeFilter === card.filterValue;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectFilter?.(card.filterValue)}
            className={`group rounded-xl border bg-white p-4 text-left shadow-2xs transition hover:border-slate-300 hover:shadow-xs ${
              isSelected
                ? `border-transparent ring-2 ${card.ringClass}`
                : "border-slate-200/90"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 sm:text-sm">
                {card.label}
              </span>
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
              >
                {card.icon}
              </span>
            </div>

            {isLoading ? (
              <div className="mt-2 h-8 w-14 animate-pulse rounded-md bg-slate-200" />
            ) : (
              <p className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl ${card.valueClass}`}>
                {card.value}
              </p>
            )}
          </button>
        );
      })}
    </section>
  );
}
