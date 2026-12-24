import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  User,
} from 'lucide-react';
import { Dispatch } from '../types/dispatch';
import { formatDateVN, getDeadlineInfo } from '../utils/dateUtils';
import {
  ApprovalBadge,
  DeadlineBadge,
  PriorityBadge,
  TypeBadge,
} from './Badges';

interface DeadlineBoardProps {
  dispatches: Dispatch[];
  todayISO: string;
  canEdit: boolean;
  canComplete: boolean;
  onToggleComplete: (dispatch: Dispatch) => void;
  onView: (dispatch: Dispatch) => void;
  onEdit: (dispatch: Dispatch) => void;
}

interface SectionConfig {
  key: string;
  title: string;
  subtitle: string;
  items: Dispatch[];
  headerBg: string;
  headerText: string;
  countBg: string;
  borderColor: string;
  icon: typeof AlertCircle;
}

export function DeadlineBoard({
  dispatches,
  todayISO,
  canEdit,
  canComplete,
  onToggleComplete,
  onView,
  onEdit,
}: DeadlineBoardProps) {
  const overdue: Dispatch[] = [];
  const dueToday: Dispatch[] = [];
  const dueSoon: Dispatch[] = [];
  const onTrack: Dispatch[] = [];
  const completed: Dispatch[] = [];

  for (const d of dispatches) {
    const dl = getDeadlineInfo(d, todayISO);
    if (dl.state === 'overdue') overdue.push(d);
    else if (dl.state === 'due_today') dueToday.push(d);
    else if (dl.state === 'due_soon') dueSoon.push(d);
    else if (dl.state === 'completed') completed.push(d);
    else onTrack.push(d);
  }

  const sections: SectionConfig[] = [
    {
      key: 'overdue',
      title: 'Quá hạn xử lý',
      subtitle: 'Cần xử lý ngay lập tức',
      items: overdue,
      headerBg: 'bg-rose-50',
      headerText: 'text-rose-800',
      countBg: 'bg-rose-600 text-white',
      borderColor: 'border-rose-200',
      icon: AlertCircle,
    },
    {
      key: 'due_today',
      title: 'Đến hạn hôm nay',
      subtitle: 'Hạn chót trong ngày hôm nay',
      items: dueToday,
      headerBg: 'bg-orange-50',
      headerText: 'text-orange-800',
      countBg: 'bg-orange-500 text-white',
      borderColor: 'border-orange-200',
      icon: AlertTriangle,
    },
    {
      key: 'due_soon',
      title: 'Sắp đến hạn (1–3 ngày tới)',
      subtitle: 'Nên chuẩn bị và rà soát sớm',
      items: dueSoon,
      headerBg: 'bg-amber-50',
      headerText: 'text-amber-900',
      countBg: 'bg-amber-500 text-white',
      borderColor: 'border-amber-200',
      icon: Clock,
    },
    {
      key: 'on_track',
      title: 'Trong hạn / Không giới hạn',
      subtitle: 'Các công văn đang theo dõi bình thường',
      items: onTrack,
      headerBg: 'bg-sky-50/70',
      headerText: 'text-sky-900',
      countBg: 'bg-sky-600 text-white',
      borderColor: 'border-slate-200',
      icon: Calendar,
    },
    {
      key: 'completed',
      title: 'Đã hoàn thành',
      subtitle: 'Các công văn đã xử lý xong',
      items: completed,
      headerBg: 'bg-emerald-50/80',
      headerText: 'text-emerald-900',
      countBg: 'bg-emerald-600 text-white',
      borderColor: 'border-emerald-200',
      icon: CheckCircle2,
    },
  ].filter((s) => s.items.length > 0);

  if (sections.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
        <p className="text-base font-semibold text-slate-700">
          Không có công văn nào để hiển thị
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Hãy thêm công văn mới hoặc điều chỉnh bộ lọc phía trên.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {sections.map((section) => {
        const Icon = section.icon;
        return (
          <section
            key={section.key}
            className={`overflow-hidden rounded-2xl border ${section.borderColor} bg-white shadow-xs`}
          >
            <div
              className={`flex items-center justify-between px-4 py-3 border-b ${section.borderColor} ${section.headerBg}`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`h-5 w-5 ${section.headerText}`} />
                <div>
                  <h3 className={`text-sm font-bold ${section.headerText}`}>
                    {section.title}
                  </h3>
                  <p className="text-xs text-slate-500">{section.subtitle}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${section.countBg}`}
              >
                {section.items.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
              {section.items.map((d) => {
                const dl = getDeadlineInfo(d, todayISO);
                const isCompleted = d.status === 'completed';

                return (
                  <div
                    key={d.id}
                    className={`group flex flex-col justify-between rounded-xl border p-3.5 transition-all hover:shadow-sm ${
                      isCompleted
                        ? 'border-slate-200 bg-slate-50/50'
                        : 'border-slate-200/90 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <TypeBadge type={d.type} />
                          <span className="text-xs font-bold text-slate-800">
                            {d.documentNumber}
                          </span>
                          {d.priority !== 'normal' && (
                            <PriorityBadge priority={d.priority} />
                          )}
                          <ApprovalBadge status={d.approvalStatus} />
                        </div>
                        <div className="flex items-center gap-1">
                          {canEdit && (
                            <button
                              onClick={() => onEdit(d)}
                              title="Chỉnh sửa"
                              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {canComplete && (
                            <button
                              onClick={() => onToggleComplete(d)}
                              title={
                                isCompleted
                                  ? 'Mở lại công văn'
                                  : 'Đánh dấu hoàn thành'
                              }
                              className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                                isCompleted
                                  ? 'border-emerald-500 bg-emerald-500 text-white'
                                  : 'border-slate-300 bg-white text-transparent hover:border-emerald-500 hover:text-emerald-500'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </button>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => onView(d)}
                        className="mt-2 block text-left"
                      >
                        <h4
                          className={`text-sm font-semibold leading-snug ${
                            isCompleted
                              ? 'text-slate-500 line-through'
                              : 'text-slate-900 group-hover:text-indigo-700'
                          }`}
                        >
                          {d.title}
                        </h4>
                      </button>

                      <div className="mt-2 space-y-1 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5 truncate">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">
                            {d.type === 'incoming' ? 'Từ: ' : 'Gửi: '}
                            <strong className="font-medium text-slate-700">
                              {d.organization}
                            </strong>
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5 truncate">
                          <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">
                            {d.assignee || 'Chưa phân công'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <DeadlineBadge info={dl} />
                      <span className="text-xs text-slate-500 tabular-nums">
                        {isCompleted && d.completedAt
                          ? `Xong: ${formatDateVN(d.completedAt)}`
                          : d.dueDate
                          ? `Hạn: ${formatDateVN(d.dueDate)}`
                          : 'Không đặt hạn'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
