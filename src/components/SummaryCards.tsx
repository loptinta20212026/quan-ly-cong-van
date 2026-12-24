import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Hourglass,
} from 'lucide-react';

interface SummaryStats {
  total: number;
  overdue: number;
  dueToday: number;
  dueSoon: number;
  inProgressActive: number;
  completed: number;
  incoming: number;
  outgoing: number;
}

interface SummaryCardsProps {
  stats: SummaryStats;
  onClickOverdueToday: () => void;
  onClickDueSoon: () => void;
  onClickActive: () => void;
  onClickCompleted: () => void;
}

export function SummaryCards({
  stats,
  onClickOverdueToday,
  onClickDueSoon,
  onClickActive,
  onClickCompleted,
}: SummaryCardsProps) {
  const urgentCount = stats.overdue + stats.dueToday;
  const completionPct =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {/* Card 1: Overdue & Due Today */}
      <button
        onClick={onClickOverdueToday}
        className={`group text-left rounded-2xl border p-4 transition-all hover:shadow-md ${
          urgentCount > 0
            ? 'border-rose-200 bg-gradient-to-br from-rose-50 via-white to-white hover:border-rose-300'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-600">
              Quá hạn &amp; Hôm nay
            </p>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {urgentCount}
            </p>
          </div>
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              urgentCount > 0
                ? 'bg-rose-100 text-rose-600'
                : 'bg-slate-100 text-slate-400'
            }`}
          >
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-rose-600">{stats.overdue} quá hạn</span>
          <span>•</span>
          <span className="font-medium text-orange-600">
            {stats.dueToday} đến hạn hôm nay
          </span>
        </div>
      </button>

      {/* Card 2: Due Soon (1-3 days) */}
      <button
        onClick={onClickDueSoon}
        className="group text-left rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-white p-4 transition-all hover:border-amber-300 hover:shadow-md"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Sắp đến hạn (1–3 ngày)
            </p>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {stats.dueSoon}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Clock className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-2.5 text-xs text-slate-500">
          Cần ưu tiên hoàn thiện để tránh trễ hạn
        </p>
      </button>

      {/* Card 3: Total Active / In Progress */}
      <button
        onClick={onClickActive}
        className="group text-left rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-indigo-300 hover:shadow-md"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
              Chưa hoàn thành
            </p>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {stats.inProgressActive}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Hourglass className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500">
          <span>Tổng sổ: {stats.total}</span>
          <span>•</span>
          <span>{stats.incoming} đến</span>
          <span>/</span>
          <span>{stats.outgoing} đi</span>
        </div>
      </button>

      {/* Card 4: Completed */}
      <button
        onClick={onClickCompleted}
        className="group text-left rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 via-white to-white p-4 transition-all hover:border-emerald-300 hover:shadow-md"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Đã hoàn thành
            </p>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {stats.completed}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs text-emerald-700 font-medium">
          <span>Đạt {completionPct}% tổng số công văn</span>
        </div>
      </button>
    </div>
  );
}
