import { FormEvent, useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CalendarClock, X } from 'lucide-react';
import { UserAccount } from '../types/auth';
import {
  ApprovalStatus,
  Dispatch,
  DispatchPriority,
  DispatchStatus,
  DispatchType,
} from '../types/dispatch';
import { addDaysISO, getTodayISO } from '../utils/dateUtils';

interface DispatchModalProps {
  open: boolean;
  editingDispatch: Dispatch | null;
  users: UserAccount[];
  currentUser: UserAccount;
  canApprove: boolean;
  canAssign: boolean;
  suggestedIncomingReg: string;
  suggestedOutgoingReg: string;
  onClose: () => void;
  onSave: (
    data: Omit<Dispatch, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => void;
}

export function DispatchModal({
  open,
  editingDispatch,
  users,
  currentUser,
  canApprove,
  canAssign,
  suggestedIncomingReg,
  suggestedOutgoingReg,
  onClose,
  onSave,
}: DispatchModalProps) {
  const today = getTodayISO();

  const [type, setType] = useState<DispatchType>('incoming');
  const [registerNumber, setRegisterNumber] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [issueDate, setIssueDate] = useState(today);
  const [receivedOrSentDate, setReceivedOrSentDate] = useState(today);
  const [dueDate, setDueDate] = useState(addDaysISO(today, 3));
  const [assignedUserId, setAssignedUserId] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState<DispatchPriority>('normal');
  const [status, setStatus] = useState<DispatchStatus>('pending');
  const [approvalStatus, setApprovalStatus] =
    useState<ApprovalStatus>('waiting_approval');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const activeUsers = users.filter((u) => u.active);

  useEffect(() => {
    if (!open) return;
    setError('');

    if (editingDispatch) {
      setType(editingDispatch.type);
      setRegisterNumber(editingDispatch.registerNumber);
      setDocumentNumber(editingDispatch.documentNumber);
      setTitle(editingDispatch.title);
      setOrganization(editingDispatch.organization);
      setIssueDate(editingDispatch.issueDate);
      setReceivedOrSentDate(editingDispatch.receivedOrSentDate);
      setDueDate(editingDispatch.dueDate);
      setAssignedUserId(editingDispatch.assignedUserId || '');
      setAssignee(editingDispatch.assignee);
      setPriority(editingDispatch.priority);
      setStatus(editingDispatch.status);
      setApprovalStatus(editingDispatch.approvalStatus || 'waiting_approval');
      setNotes(editingDispatch.notes);
    } else {
      setType('incoming');
      setRegisterNumber(suggestedIncomingReg);
      setDocumentNumber('');
      setTitle('');
      setOrganization('');
      setIssueDate(today);
      setReceivedOrSentDate(today);
      setDueDate(addDaysISO(today, 3));
      setAssignedUserId('');
      setAssignee('');
      setPriority('normal');
      setStatus('pending');
      // If Clerk creates it, defaults to waiting_approval; if Principal/VP creates it, can choose
      setApprovalStatus(canApprove ? 'approved' : 'waiting_approval');
      setNotes('');
    }
  }, [open, editingDispatch, suggestedIncomingReg, today, canApprove]);

  if (!open) return null;

  const handleTypeSwitch = (nextType: DispatchType) => {
    setType(nextType);
    if (!editingDispatch) {
      if (
        registerNumber === suggestedIncomingReg ||
        registerNumber === suggestedOutgoingReg ||
        !registerNumber.trim()
      ) {
        setRegisterNumber(
          nextType === 'incoming' ? suggestedIncomingReg : suggestedOutgoingReg
        );
      }
    }
  };

  const handleSelectAssigneeUser = (userId: string) => {
    setAssignedUserId(userId);
    const chosen = users.find((u) => u.id === userId);
    if (chosen) {
      setAssignee(`${chosen.fullName} (${chosen.title})`);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!documentNumber.trim()) {
      setError('Vui lòng nhập Số & ký hiệu văn bản.');
      return;
    }
    if (!title.trim()) {
      setError('Vui lòng nhập Trích yếu nội dung công văn.');
      return;
    }
    if (!organization.trim()) {
      setError(
        type === 'incoming'
          ? 'Vui lòng nhập Cơ quan ban hành.'
          : 'Vui lòng nhập Nơi nhận.'
      );
      return;
    }

    const finalApprovalStatus: ApprovalStatus = canApprove
      ? approvalStatus
      : editingDispatch?.approvalStatus || 'waiting_approval';

    onSave(
      {
        type,
        registerNumber: registerNumber.trim(),
        documentNumber: documentNumber.trim(),
        title: title.trim(),
        organization: organization.trim(),
        issueDate,
        receivedOrSentDate,
        dueDate,
        assignee: assignee.trim(),
        assignedUserId: assignedUserId || undefined,
        priority,
        status,
        approvalStatus: finalApprovalStatus,
        leadershipDirective: editingDispatch?.leadershipDirective,
        approvedBy:
          finalApprovalStatus === 'approved'
            ? editingDispatch?.approvedBy || currentUser.fullName
            : undefined,
        approvedAt:
          finalApprovalStatus === 'approved'
            ? editingDispatch?.approvedAt || today
            : undefined,
        createdBy: editingDispatch?.createdBy || currentUser.fullName,
        notes: notes.trim(),
        completedAt:
          status === 'completed'
            ? editingDispatch?.completedAt || getTodayISO()
            : undefined,
      },
      editingDispatch?.id
    );
  };

  const quickDeadlines = [
    { label: 'Hôm nay', value: today },
    { label: '+3 ngày', value: addDaysISO(today, 3) },
    { label: '+7 ngày', value: addDaysISO(today, 7) },
    { label: '+15 ngày', value: addDaysISO(today, 15) },
    { label: 'Không hạn', value: '' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingDispatch ? 'Chỉnh sửa công văn' : 'Thêm công văn mới'}
            </h2>
            <p className="text-xs text-slate-500">
              Nhập thông tin chi tiết và đặt hạn xử lý để theo dõi tự động
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Type Toggle */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              Loại công văn
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleTypeSwitch('incoming')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                  type === 'incoming'
                    ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ArrowDownLeft className="h-4 w-4" />
                Công văn đến
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('outgoing')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                  type === 'outgoing'
                    ? 'border-violet-500 bg-violet-50 text-violet-700 ring-2 ring-violet-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ArrowUpRight className="h-4 w-4" />
                Công văn đi
              </button>
            </div>
          </div>

          {/* Numbers Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Số &amp; ký hiệu văn bản <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                placeholder={
                  type === 'incoming' ? 'VD: 1285/SGDĐT-GDTrH' : 'VD: 92/CV-THPT'
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {type === 'incoming' ? 'Số đến (Sổ văn thư)' : 'Số đi (Sổ văn thư)'}
              </label>
              <input
                type="text"
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
                placeholder={type === 'incoming' ? 'VD: ĐẾN-045' : 'VD: ĐI-021'}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Trích yếu nội dung <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nhập tóm tắt nội dung chính của công văn..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Organization & Assignee */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {type === 'incoming' ? 'Cơ quan ban hành' : 'Nơi nhận'}{' '}
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder={
                  type === 'incoming'
                    ? 'VD: Sở GD&ĐT, Phòng GD&ĐT...'
                    : 'VD: Phòng GD&ĐT, UBND Quận...'
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Người / Bộ phận phụ trách
              </label>
              {canAssign ? (
                <div className="space-y-1.5">
                  <select
                    value={assignedUserId}
                    onChange={(e) => handleSelectAssigneeUser(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">-- Chọn cán bộ trong trường --</option>
                    {activeUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.title})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={assignee}
                    onChange={(e) => {
                      setAssignee(e.target.value);
                      setAssignedUserId('');
                    }}
                    placeholder="Hoặc nhập tên tổ/bộ phận khác..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  placeholder="Chờ lãnh đạo phân công hoặc ghi bộ phận đề xuất..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              )}
            </div>
          </div>

          {/* Dates Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ngày ban hành văn bản
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {type === 'incoming' ? 'Ngày tiếp nhận' : 'Ngày gửi đi'}
              </label>
              <input
                type="date"
                value={receivedOrSentDate}
                onChange={(e) => setReceivedOrSentDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Due Date Highlight Box */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                <CalendarClock className="h-4 w-4 text-indigo-600" />
                Hạn xử lý / Hạn hoàn thành
              </label>
              <div className="flex flex-wrap gap-1">
                {quickDeadlines.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setDueDate(preset.value)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                      dueDate === preset.value
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Priority, Status & Approval */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Độ khẩn
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as DispatchPriority)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value="normal">Thường</option>
                <option value="urgent">Khẩn</option>
                <option value="very_urgent">Thượng khẩn</option>
                <option value="express">Hỏa tốc</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Trạng thái xử lý
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as DispatchStatus)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value="pending">Mới tiếp nhận</option>
                <option value="in_progress">Đang xử lý</option>
                <option value="completed">Đã hoàn thành</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phê duyệt lãnh đạo
              </label>
              {canApprove ? (
                <select
                  value={approvalStatus}
                  onChange={(e) =>
                    setApprovalStatus(e.target.value as ApprovalStatus)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="waiting_approval">Chờ lãnh đạo duyệt</option>
                  <option value="approved">Đã phê duyệt</option>
                  <option value="not_required">Không yêu cầu duyệt</option>
                </select>
              ) : (
                <div className="rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700">
                  Trình Ban Giám hiệu duyệt
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Ghi chú / Kết quả xử lý
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ghi nhận tiến độ hoặc tờ trình kèm theo..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 transition-colors"
            >
              {editingDispatch ? 'Lưu thay đổi' : 'Thêm công văn'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
