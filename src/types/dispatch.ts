export type DispatchType = 'incoming' | 'outgoing';

export type DispatchPriority = 'normal' | 'urgent' | 'very_urgent' | 'express';

export type DispatchStatus = 'pending' | 'in_progress' | 'completed';

export type ApprovalStatus = 'waiting_approval' | 'approved' | 'not_required';

export type DeadlineState =
  | 'completed'
  | 'overdue'
  | 'due_today'
  | 'due_soon'
  | 'on_track'
  | 'no_due';

export interface Dispatch {
  id: string;
  type: DispatchType;
  registerNumber: string;
  documentNumber: string;
  title: string;
  organization: string;
  issueDate: string; // YYYY-MM-DD
  receivedOrSentDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD or ''
  assignee: string;
  assignedUserId?: string;
  priority: DispatchPriority;
  status: DispatchStatus;
  approvalStatus: ApprovalStatus;
  leadershipDirective?: string;
  approvedBy?: string;
  approvedAt?: string;
  createdBy?: string;
  notes: string;
  completedAt?: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export type ActiveTab =
  | 'all'
  | 'due'
  | 'pending_approval'
  | 'my_tasks'
  | 'incoming'
  | 'outgoing'
  | 'completed'
  | 'admin';

export type ViewMode = 'table' | 'board';

export type SortOption = 'deadline_asc' | 'issue_desc' | 'updated_desc';

export interface DeadlineInfo {
  state: DeadlineState;
  daysDiff: number | null; // positive = days left, 0 = today, negative = days overdue
  label: string;
  shortLabel: string;
  completedLate?: boolean;
}
