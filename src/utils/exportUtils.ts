import { Dispatch } from '../types/dispatch';
import {
  formatDateVN,
  getDeadlineInfo,
  getTodayISO,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from './dateUtils';

function escapeCsvCell(value: string): string {
  const safe = value.replace(/\r?\n/g, ' ').replace(/"/g, '""');
  return `"${safe}"`;
}

/**
 * Exports dispatches to a UTF-8 BOM CSV file that opens cleanly in Microsoft Excel with Vietnamese accents.
 */
export function exportDispatchesToCSV(dispatches: Dispatch[]): void {
  const headers = [
    'Loại công văn',
    'Số sổ',
    'Số & ký hiệu',
    'Trích yếu nội dung',
    'Cơ quan ban hành / Nơi nhận',
    'Ngày ban hành',
    'Ngày đến / gửi',
    'Hạn xử lý',
    'Tình trạng hạn',
    'Độ khẩn',
    'Phê duyệt lãnh đạo',
    'Bút phê chỉ đạo',
    'Người phê duyệt',
    'Trạng thái',
    'Người phụ trách',
    'Ngày hoàn thành',
    'Ghi chú / Kết quả',
  ];

  const today = getTodayISO();
  const rows = dispatches.map((d) => {
    const dl = getDeadlineInfo(d, today);
    const approvalLabel =
      d.approvalStatus === 'approved'
        ? 'Đã phê duyệt'
        : d.approvalStatus === 'waiting_approval'
        ? 'Chờ lãnh đạo duyệt'
        : 'Không yêu cầu';

    return [
      d.type === 'incoming' ? 'Công văn đến' : 'Công văn đi',
      d.registerNumber,
      d.documentNumber,
      d.title,
      d.organization,
      formatDateVN(d.issueDate),
      formatDateVN(d.receivedOrSentDate),
      formatDateVN(d.dueDate),
      dl.label,
      PRIORITY_LABELS[d.priority],
      approvalLabel,
      d.leadershipDirective || '',
      d.approvedBy || '',
      STATUS_LABELS[d.status],
      d.assignee,
      formatDateVN(d.completedAt),
      d.notes,
    ].map(escapeCsvCell);
  });

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join(
      '\n'
    );
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `so-cong-van-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exports all dispatches as a JSON backup file.
 */
export function exportDispatchesToJSON(dispatches: Dispatch[]): void {
  const today = getTodayISO();
  const blob = new Blob([JSON.stringify(dispatches, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `backup-cong-van-${today}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
