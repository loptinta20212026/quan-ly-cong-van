import { DeadlineInfo, Dispatch, DispatchPriority, DispatchStatus } from '../types/dispatch';

/**
 * Returns local date string in YYYY-MM-DD format.
 */
export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Adds (or subtracts) days from a YYYY-MM-DD date string.
 */
export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

/**
 * Returns number of whole calendar days between two YYYY-MM-DD strings (target - base).
 */
export function diffDaysISO(targetISO: string, baseISO: string): number {
  const [ty, tm, td] = targetISO.split('-').map(Number);
  const [by, bm, bd] = baseISO.split('-').map(Number);
  const targetUTC = Date.UTC(ty, tm - 1, td);
  const baseUTC = Date.UTC(by, bm - 1, bd);
  return Math.round((targetUTC - baseUTC) / (1000 * 60 * 60 * 24));
}

/**
 * Formats YYYY-MM-DD to dd/MM/yyyy for Vietnamese display.
 */
export function formatDateVN(isoDate?: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Formats today's date in Vietnamese long format (e.g., Thứ Năm, 24/12/2026).
 */
export function formatTodayLongVN(): string {
  const now = new Date();
  const weekdays = [
    'Chủ Nhật',
    'Thứ Hai',
    'Thứ Ba',
    'Thứ Tư',
    'Thứ Năm',
    'Thứ Sáu',
    'Thứ Bảy',
  ];
  const w = weekdays[now.getDay()];
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${w}, ${dd}/${mm}/${yyyy}`;
}

/**
 * Computes deadline status & labels for a dispatch.
 */
export function getDeadlineInfo(dispatch: Dispatch, todayISO: string = getTodayISO()): DeadlineInfo {
  if (dispatch.status === 'completed') {
    let completedLate = false;
    if (dispatch.dueDate && dispatch.completedAt) {
      completedLate = diffDaysISO(dispatch.completedAt, dispatch.dueDate) > 0;
    }
    return {
      state: 'completed',
      daysDiff: null,
      label: completedLate ? 'Hoàn thành (trễ hạn)' : 'Đã hoàn thành',
      shortLabel: 'Hoàn thành',
      completedLate,
    };
  }

  if (!dispatch.dueDate) {
    return {
      state: 'no_due',
      daysDiff: null,
      label: 'Không giới hạn',
      shortLabel: 'Không hạn',
    };
  }

  const diff = diffDaysISO(dispatch.dueDate, todayISO);

  if (diff < 0) {
    const overdueDays = Math.abs(diff);
    return {
      state: 'overdue',
      daysDiff: diff,
      label: `Quá hạn ${overdueDays} ngày`,
      shortLabel: `Trễ ${overdueDays} ngày`,
    };
  }

  if (diff === 0) {
    return {
      state: 'due_today',
      daysDiff: 0,
      label: 'Đến hạn hôm nay',
      shortLabel: 'Hôm nay',
    };
  }

  if (diff <= 3) {
    return {
      state: 'due_soon',
      daysDiff: diff,
      label: `Còn ${diff} ngày`,
      shortLabel: `Còn ${diff} ngày`,
    };
  }

  return {
    state: 'on_track',
    daysDiff: diff,
    label: `Còn ${diff} ngày`,
    shortLabel: `Còn ${diff} ngày`,
  };
}

/**
 * Priority rank for sorting: higher = more urgent.
 */
export function getDeadlineUrgencyWeight(dispatch: Dispatch, todayISO: string = getTodayISO()): number {
  const info = getDeadlineInfo(dispatch, todayISO);
  switch (info.state) {
    case 'overdue':
      // Most overdue first
      return 0 + (info.daysDiff ?? 0);
    case 'due_today':
      return 1000;
    case 'due_soon':
      return 2000 + (info.daysDiff ?? 0);
    case 'on_track':
      return 3000 + (info.daysDiff ?? 0);
    case 'no_due':
      return 4000;
    case 'completed':
      return 5000;
  }
}

export const PRIORITY_LABELS: Record<DispatchPriority, string> = {
  normal: 'Thường',
  urgent: 'Khẩn',
  very_urgent: 'Thượng khẩn',
  express: 'Hỏa tốc',
};

export const STATUS_LABELS: Record<DispatchStatus, string> = {
  pending: 'Mới tiếp nhận',
  in_progress: 'Đang xử lý',
  completed: 'Đã hoàn thành',
};
