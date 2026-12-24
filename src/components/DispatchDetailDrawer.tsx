import { useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Edit3,
  FileText,
  Lock,
  RotateCcw,
  Save,
  Stamp,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { UserAccount } from '../types/auth';
import { Dispatch, DispatchStatus } from '../types/dispatch';
import { formatDateVN, getDeadlineInfo } from '../utils/dateUtils';
import {
  ApprovalBadge,
  DeadlineBadge,
  PriorityBadge,
  StatusBadge,
  TypeBadge,
} from './Badges';

interface DispatchDetailDrawerProps {
  dispatch: Dispatch | null;
  todayISO: string;
  users: UserAccount[];
  canEdit: boolean;
  canDelete: boolean;
  canComplete: boolean;
  canApprove: boolean;
  canAssign: boolean;
  onClose: () => void;
  onUpdateStatus: (dispatch: Dispatch, nextStatus: DispatchStatus) => void;
  onUpdateNotes: (dispatch: Dispatch, notes: string) => void;
  onApproveDispatch: (
    dispatch: Dispatch,
    directive: string,
    assignedUserId?: string
  ) => void;
  onEdit: (dispatch: Dispatch) => void;
  onDelete: (dispatch: Dispatch) => void;
}

export function DispatchDetailDrawer({
  dispatch,
  todayISO,
  users,
  canEdit,
  canDelete,
  canComplete,
  canApprove,
  canAssign,
  onClose,
  onUpdateStatus,
  onUpdateNotes,
  onApproveDispatch,
  onEdit,
  onDelete,
}: DispatchDetailDrawerProps) {
  const [notesDraft, setNotesDraft] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);
  const [directiveDraft, setDirectiveDraft] = useState('');
  const [selectedAssigneeId, setSelectedAssigneeId] = useState('');

  useEffect(() => {
    if (dispatch) {
      setNotesDraft(dispatch.notes);
      setDirectiveDraft(dispatch.leadershipDirective || '');
      setSelectedAssigneeId(dispatch.assignedUserId || '');
      setNotesSaved(false);
    }
  }, [dispatch]);

  if (!dispatch) return null;

  const dl = getDeadlineInfo(dispatch, todayISO);
  const isCompleted = dispatch.status === 'completed';
  const activeUsers = users.filter((u) => u.active);

  const handleSaveNotes = () => {
    onUpdateNotes(dispatch, notesDraft.trim());
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <TypeBadge type={dispatch.type} />
              <PriorityBadge priority={dispatch.priority} />
              <ApprovalBadge status={dispatch.approvalStatus} />
              <DeadlineBadge info={dl} />
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              {dispatch.documentNumber}
            </h2>
            {dispatch.registerNumber && (
              <p className="text-xs text-slate-500">
                Số sổ văn thư: <strong>{dispatch.registerNumber}</strong>
                {dispatch.createdBy && (
                  <> • Người vào sổ: {dispatch.createdBy}</>
                )}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Title */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Trích yếu nội dung
            </p>
            <p className="text-base font-semibold leading-relaxed text-slate-900">
              {dispatch.title}
            </p>
          </div>

          {/* Leadership Approval & Directive Box */}
          <div
            className={`rounded-2xl border p-4 ${
              dispatch.approvalStatus === 'waiting_approval'
                ? 'border-purple-200 bg-purple-50/60'
                : 'border-amber-200/80 bg-amber-50/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-800">
                <Stamp className="h-4 w-4 text-purple-600" />
                Phê duyệt &amp; Bút phê lãnh đạo
              </span>
              <ApprovalBadge status={dispatch.approvalStatus} />
            </div>

            {dispatch.approvedBy && (
              <p className="mb-2.5 text-xs text-emerald-800">
                Người duyệt: <strong>{dispatch.approvedBy}</strong>
                {dispatch.approvedAt && (
                  <> ({formatDateVN(dispatch.approvedAt)})</>
                )}
              </p>
            )}

            {canApprove ? (
              <div className="space-y-2.5">
                <textarea
                  rows={2}
                  value={directiveDraft}
                  onChange={(e) => setDirectiveDraft(e.target.value)}
                  placeholder="Nhập ý kiến bút phê / chỉ đạo của Ban Giám hiệu..."
                  className="w-full rounded-xl border border-purple-200 bg-white p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />

                {canAssign && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Giao cán bộ chủ trì xử lý
                    </label>
                    <select
                      value={selectedAssigneeId}
                      onChange={(e) => setSelectedAssigneeId(e.target.value)}
                      className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">-- Giữ nguyên người phụ trách hiện tại --</option>
                      {activeUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.fullName} ({u.title})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onApproveDispatch(
                      dispatch,
                      directiveDraft.trim(),
                      selectedAssigneeId || undefined
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-purple-700 transition-colors"
                >
                  <Stamp className="h-3.5 w-3.5" />
                  {dispatch.approvalStatus === 'approved'
                    ? 'Cập nhật bút phê & giao việc'
                    : 'Phê duyệt & Lưu chỉ đạo'}
                </button>
              </div>
            ) : (
              <div>
                {dispatch.leadershipDirective ? (
                  <p className="rounded-xl bg-white/90 border border-slate-200/70 p-3 text-xs leading-relaxed text-slate-700">
                    “{dispatch.leadershipDirective}”
                  </p>
                ) : (
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Lock className="h-3.5 w-3.5 text-slate-400" />
                    Chỉ Hiệu trưởng hoặc Hiệu phó có quyền phê duyệt và ghi bút phê chỉ đạo.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Quick Status Action Bar */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Trạng thái xử lý
              </span>
              <StatusBadge status={dispatch.status} />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'pending', label: 'Mới tiếp nhận' },
                  { id: 'in_progress', label: 'Đang xử lý' },
                  { id: 'completed', label: 'Đã hoàn thành' },
                ] as { id: DispatchStatus; label: string }[]
              ).map((st) => {
                const active = dispatch.status === st.id;
                const disabled = !canComplete && st.id === 'completed';
                return (
                  <button
                    key={st.id}
                    disabled={disabled || (!canEdit && !canComplete)}
                    onClick={() => onUpdateStatus(dispatch, st.id)}
                    className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition-all ${
                      disabled || (!canEdit && !canComplete)
                        ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                        : active
                        ? st.id === 'completed'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : st.id === 'in_progress'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-700 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Metadata grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 p-3">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {dispatch.type === 'incoming' ? 'Cơ quan ban hành' : 'Nơi nhận'}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {dispatch.organization}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 p-3">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <User className="h-3.5 w-3.5 text-slate-400" />
                Phụ trách xử lý
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {dispatch.assignee || 'Chưa phân công'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 p-3">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Ngày ban hành / {dispatch.type === 'incoming' ? 'Ngày đến' : 'Ngày gửi'}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                {formatDateVN(dispatch.issueDate)} •{' '}
                {formatDateVN(dispatch.receivedOrSentDate)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 p-3">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                Hạn xử lý
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                {dispatch.dueDate ? formatDateVN(dispatch.dueDate) : 'Không giới hạn'}
              </p>
            </div>

            {isCompleted && dispatch.completedAt && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 sm:col-span-2">
                <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CalendarCheck2 className="h-3.5 w-3.5" />
                  Ngày đánh dấu hoàn thành
                </p>
                <p className="mt-1 text-sm font-bold text-emerald-900 tabular-nums">
                  {formatDateVN(dispatch.completedAt)}
                </p>
              </div>
            )}
          </div>

          {/* Notes & Result */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <FileText className="h-3.5 w-3.5" />
                Ghi chú &amp; Kết quả xử lý
              </label>
              {canEdit && notesDraft.trim() !== dispatch.notes && (
                <button
                  onClick={handleSaveNotes}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Save className="h-3 w-3" />
                  Lưu ghi chú
                </button>
              )}
              {notesSaved && (
                <span className="text-xs font-medium text-emerald-600">
                  Đã lưu ghi chú!
                </span>
              )}
            </div>
            <textarea
              rows={3}
              readOnly={!canEdit}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Cập nhật tiến độ xử lý hoặc kết quả thực hiện công văn này..."
              className={`w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                !canEdit ? 'bg-slate-50 text-slate-500' : ''
              }`}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center gap-2">
            {canEdit && (
              <button
                onClick={() => onEdit(dispatch)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Sửa thông tin
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => onDelete(dispatch)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa
              </button>
            )}
          </div>

          {canComplete && (
            <button
              onClick={() =>
                onUpdateStatus(
                  dispatch,
                  isCompleted ? 'in_progress' : 'completed'
                )
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors ${
                isCompleted
                  ? 'bg-slate-700 hover:bg-slate-800'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isCompleted ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Mở lại công văn
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Đánh dấu hoàn thành
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
