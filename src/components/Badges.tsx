import {
  AlertCircle,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Minus,
  ShieldAlert,
  ShieldCheck,
  Stamp,
  UserCheck,
} from 'lucide-react';
import { UserRole } from '../types/auth';
import {
  ApprovalStatus,
  DeadlineInfo,
  DispatchPriority,
  DispatchStatus,
  DispatchType,
} from '../types/dispatch';
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/dateUtils';
import { ROLE_LABELS } from '../utils/rbac';

export function RoleBadge({ role }: { role: UserRole }) {
  if (role === 'admin') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-900 ring-1 ring-inset ring-rose-600/25">
        <ShieldAlert className="h-3 w-3 text-rose-600" />
        {ROLE_LABELS[role]}
      </span>
    );
  }
  if (role === 'principal') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 ring-1 ring-inset ring-amber-600/25">
        <Crown className="h-3 w-3 text-amber-600" />
        {ROLE_LABELS[role]}
      </span>
    );
  }
  if (role === 'vice_principal') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800 ring-1 ring-inset ring-indigo-600/20">
        <ShieldCheck className="h-3 w-3 text-indigo-600" />
        {ROLE_LABELS[role]}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 ring-1 ring-inset ring-teal-600/20">
      <UserCheck className="h-3 w-3 text-teal-600" />
      {ROLE_LABELS[role]}
    </span>
  );
}

export function ApprovalBadge({ status }: { status?: ApprovalStatus }) {
  if (status === 'waiting_approval') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700 ring-1 ring-inset ring-purple-600/20">
        <Stamp className="h-3 w-3" />
        Chờ duyệt
      </span>
    );
  }
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
        <Stamp className="h-3 w-3" />
        Đã duyệt
      </span>
    );
  }
  return null;
}

export function TypeBadge({ type }: { type: DispatchType }) {
  if (type === 'incoming') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
        <ArrowDownLeft className="h-3.5 w-3.5" />
        Đến
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700 ring-1 ring-inset ring-violet-600/20">
      <ArrowUpRight className="h-3.5 w-3.5" />
      Đi
    </span>
  );
}

export function DeadlineBadge({ info }: { info: DeadlineInfo }) {
  switch (info.state) {
    case 'overdue':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {info.label}
        </span>
      );
    case 'due_today':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-800 ring-1 ring-inset ring-orange-600/25">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          {info.label}
        </span>
      );
    case 'due_soon':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          {info.label}
        </span>
      );
    case 'on_track':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-600/20">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          {info.label}
        </span>
      );
    case 'completed':
      return (
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
            info.completedLate
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
              : 'bg-emerald-100 text-emerald-800 ring-emerald-600/25'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          {info.label}
        </span>
      );
    case 'no_due':
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          <Minus className="h-3 w-3 shrink-0" />
          {info.label}
        </span>
      );
  }
}

export function PriorityBadge({ priority }: { priority: DispatchPriority }) {
  if (priority === 'normal') {
    return (
      <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
        {PRIORITY_LABELS[priority]}
      </span>
    );
  }
  if (priority === 'urgent') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
        {PRIORITY_LABELS[priority]}
      </span>
    );
  }
  if (priority === 'very_urgent') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded bg-orange-50 px-1.5 py-0.5 text-[11px] font-semibold text-orange-700 ring-1 ring-inset ring-orange-600/25">
        <Flame className="h-3 w-3" />
        {PRIORITY_LABELS[priority]}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 rounded bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
      <Flame className="h-3 w-3" />
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export function StatusBadge({ status }: { status: DispatchStatus }) {
  switch (status) {
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <span className="h-2 w-2 rounded-full bg-slate-400" />
          {STATUS_LABELS[status]}
        </span>
      );
    case 'in_progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          {STATUS_LABELS[status]}
        </span>
      );
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {STATUS_LABELS[status]}
        </span>
      );
  }
}
