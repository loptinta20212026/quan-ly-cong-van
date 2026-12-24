import {
  Building2,
  Calendar,
  Check,
  Edit3,
  Eye,
  Trash2,
  User,
} from 'lucide-react';
import { Dispatch } from '../types/dispatch';
import { formatDateVN, getDeadlineInfo } from '../utils/dateUtils';
import {
  ApprovalBadge,
  DeadlineBadge,
  PriorityBadge,
  StatusBadge,
  TypeBadge,
} from './Badges';

interface DispatchTableProps {
  dispatches: Dispatch[];
  todayISO: string;
  canEdit: boolean;
  canDelete: boolean;
  canComplete: boolean;
  onToggleComplete: (dispatch: Dispatch) => void;
  onView: (dispatch: Dispatch) => void;
  onEdit: (dispatch: Dispatch) => void;
  onDelete: (dispatch: Dispatch) => void;
}

export function DispatchTable({
  dispatches,
  todayISO,
  canEdit,
  canDelete,
  canComplete,
  onToggleComplete,
  onView,
  onEdit,
  onDelete,
}: DispatchTableProps) {
  if (dispatches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
        <p className="text-base font-semibold text-slate-700">
          Không có công văn nào khớp với bộ lọc
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Hãy thử đổi từ khóa tìm kiếm, chọn danh mục khác hoặc thêm công văn mới.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="w-12 py-3 pl-4 pr-2 text-center">Xong</th>
              <th className="py-3 px-3">Số hiệu &amp; Loại</th>
              <th className="py-3 px-3">Trích yếu nội dung &amp; Đơn vị</th>
              <th className="py-3 px-3">Phụ trách</th>
              <th className="py-3 px-3">Hạn xử lý</th>
              <th className="py-3 px-3">Trạng thái</th>
              <th className="py-3 pl-3 pr-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {dispatches.map((d) => {
              const dl = getDeadlineInfo(d, todayISO);
              const isCompleted = d.status === 'completed';

              let rowAccent = 'border-l-4 border-l-transparent';
              if (dl.state === 'overdue') {
                rowAccent = 'border-l-4 border-l-rose-500 bg-rose-50/25';
              } else if (dl.state === 'due_today') {
                rowAccent = 'border-l-4 border-l-orange-500 bg-orange-50/25';
              } else if (dl.state === 'due_soon') {
                rowAccent = 'border-l-4 border-l-amber-400';
              } else if (isCompleted) {
                rowAccent = 'border-l-4 border-l-emerald-500 bg-slate-50/40';
              }

              return (
                <tr
                  key={d.id}
                  className={`${rowAccent} group transition-colors hover:bg-indigo-50/30`}
                >
                  {/* Quick Complete Toggle */}
                  <td className="py-3.5 pl-4 pr-2 text-center align-top">
                    <button
                      disabled={!canComplete}
                      onClick={() => onToggleComplete(d)}
                      title={
                        !canComplete
                          ? 'Vai trò của bạn chưa được cấp quyền đánh dấu hoàn thành'
                          : isCompleted
                          ? 'Đánh dấu chưa hoàn thành'
                          : 'Đánh dấu đã hoàn thành'
                      }
                      className={`mt-0.5 flex h-6 w-6 mx-auto items-center justify-center rounded-full border transition-all ${
                        !canComplete
                          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-300'
                          : isCompleted
                          ? 'border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600'
                          : 'border-slate-300 bg-white text-transparent hover:border-emerald-500 hover:text-emerald-500'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </button>
                  </td>

                  {/* Document number & Type */}
                  <td className="py-3.5 px-3 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <TypeBadge type={d.type} />
                      {d.priority !== 'normal' && (
                        <PriorityBadge priority={d.priority} />
                      )}
                    </div>
                    <div className="mt-1.5 font-semibold text-slate-900">
                      {d.documentNumber}
                    </div>
                    <div className="text-xs text-slate-400">
                      Sổ: {d.registerNumber || '—'}
                    </div>
                  </td>

                  {/* Title & Org */}
                  <td
                    className="py-3.5 px-3 align-top max-w-md cursor-pointer"
                    onClick={() => onView(d)}
                  >
                    <p
                      className={`font-medium leading-snug ${
                        isCompleted
                          ? 'text-slate-500 line-through decoration-slate-300'
                          : 'text-slate-900 group-hover:text-indigo-700'
                      }`}
                    >
                      {d.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {d.type === 'incoming' ? 'Từ: ' : 'Gửi: '}
                        <strong className="font-medium text-slate-700">
                          {d.organization}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Calendar className="h-3 w-3" />
                        Ban hành: {formatDateVN(d.issueDate)}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <ApprovalBadge status={d.approvalStatus} />
                    </div>
                  </td>

                  {/* Assignee */}
                  <td className="py-3.5 px-3 align-top">
                    <div className="flex items-start gap-1.5 text-xs text-slate-700 max-w-[180px]">
                      <User className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-400" />
                      <span className="leading-snug">
                        {d.assignee || 'Chưa phân công'}
                      </span>
                    </div>
                  </td>

                  {/* Deadline */}
                  <td className="py-3.5 px-3 align-top whitespace-nowrap">
                    <DeadlineBadge info={dl} />
                    <div className="mt-1.5 text-xs text-slate-500">
                      {d.dueDate ? (
                        <span>Hạn: {formatDateVN(d.dueDate)}</span>
                      ) : (
                        <span className="text-slate-400">Không đặt hạn</span>
                      )}
                    </div>
                    {isCompleted && d.completedAt && (
                      <div className="mt-0.5 text-[11px] text-emerald-700">
                        Xong ngày: {formatDateVN(d.completedAt)}
                      </div>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-3 align-top whitespace-nowrap">
                    <StatusBadge status={d.status} />
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 pl-3 pr-4 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => onView(d)}
                        title="Xem chi tiết / Bút phê"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {canEdit && (
                        <button
                          onClick={() => onEdit(d)}
                          title="Chỉnh sửa"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => onDelete(d)}
                          title="Xóa công văn"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="divide-y divide-slate-100 md:hidden">
        {dispatches.map((d) => {
          const dl = getDeadlineInfo(d, todayISO);
          const isCompleted = d.status === 'completed';
          return (
            <div
              key={d.id}
              className={`p-4 ${
                dl.state === 'overdue'
                  ? 'bg-rose-50/30 border-l-4 border-l-rose-500'
                  : dl.state === 'due_today'
                  ? 'bg-orange-50/30 border-l-4 border-l-orange-500'
                  : isCompleted
                  ? 'bg-slate-50/50 border-l-4 border-l-emerald-500'
                  : ''
              }`}
            >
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
                {canComplete && (
                  <button
                    onClick={() => onToggleComplete(d)}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all ${
                      isCompleted
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-300 bg-white text-slate-300 hover:border-emerald-500 hover:text-emerald-500'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  </button>
                )}
              </div>

              <button
                onClick={() => onView(d)}
                className="mt-2 block text-left"
              >
                <h3
                  className={`text-sm font-semibold leading-snug ${
                    isCompleted
                      ? 'text-slate-500 line-through'
                      : 'text-slate-900'
                  }`}
                >
                  {d.title}
                </h3>
              </button>

              <p className="mt-1.5 text-xs text-slate-500">
                {d.type === 'incoming' ? 'Cơ quan: ' : 'Nơi nhận: '}
                <span className="font-medium text-slate-700">
                  {d.organization}
                </span>
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <DeadlineBadge info={dl} />
                  {d.dueDate && (
                    <span className="text-xs text-slate-500">
                      Hạn {formatDateVN(d.dueDate)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {canEdit && (
                    <button
                      onClick={() => onEdit(d)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => onDelete(d)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
