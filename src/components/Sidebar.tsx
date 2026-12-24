import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Stamp,
  Upload,
  X,
} from 'lucide-react';
import { UserAccount } from '../types/auth';
import { ActiveTab } from '../types/dispatch';
import { RoleBadge } from './Badges';

interface SidebarCounts {
  all: number;
  due: number;
  overdueOrToday: number;
  pendingApproval: number;
  myTasks: number;
  incoming: number;
  outgoing: number;
  completed: number;
}

interface SidebarProps {
  currentUser: UserAccount;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  counts: SidebarCounts;
  canExport: boolean;
  canImport: boolean;
  canManageUsers: boolean;
  onOpenAccountSwitcher: () => void;
  onOpenChangePassword: () => void;
  onLogout: () => void;
  onExportCSV: () => void;
  onExportJSON: () => void;
  onImportJSON: () => void;
  onResetSample: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  currentUser,
  activeTab,
  onSelectTab,
  counts,
  canExport,
  canImport,
  canManageUsers,
  onOpenAccountSwitcher,
  onOpenChangePassword,
  onLogout,
  onExportCSV,
  onExportJSON,
  onImportJSON,
  onResetSample,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const completionRate =
    counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  const navItems: {
    id: ActiveTab;
    label: string;
    icon: typeof FolderKanban;
    count: number;
    badgeTone?: 'danger' | 'purple' | 'success' | 'default';
  }[] = [
    {
      id: 'all',
      label: 'Tất cả công văn',
      icon: FolderKanban,
      count: counts.all,
      badgeTone: 'default',
    },
    {
      id: 'due',
      label: 'Đến hạn & Quá hạn',
      icon: AlertCircle,
      count: counts.due,
      badgeTone: counts.overdueOrToday > 0 ? 'danger' : 'default',
    },
    {
      id: 'pending_approval',
      label: 'Chờ lãnh đạo duyệt',
      icon: Stamp,
      count: counts.pendingApproval,
      badgeTone: counts.pendingApproval > 0 ? 'purple' : 'default',
    },
    {
      id: 'my_tasks',
      label: 'Việc giao cho tôi',
      icon: ClipboardList,
      count: counts.myTasks,
      badgeTone: 'default',
    },
    {
      id: 'incoming',
      label: 'Công văn đến',
      icon: ArrowDownLeft,
      count: counts.incoming,
      badgeTone: 'default',
    },
    {
      id: 'outgoing',
      label: 'Công văn đi',
      icon: ArrowUpRight,
      count: counts.outgoing,
      badgeTone: 'default',
    },
    {
      id: 'completed',
      label: 'Đã hoàn thành',
      icon: CheckCircle2,
      count: counts.completed,
      badgeTone: 'success',
    },
  ];

  const content = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 leading-tight">
              Sổ Công Văn
            </h1>
            <p className="text-xs text-slate-500">Quản lý Trường học</p>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Đóng menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Current User Card + Account Actions */}
      <div className="px-3 pt-3.5 pb-1">
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
          <div className="min-w-0">
            <RoleBadge role={currentUser.role} />
            <p className="mt-1.5 truncate text-sm font-bold text-slate-900">
              {currentUser.fullName}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              {currentUser.title} • <code>{currentUser.username}</code>
            </p>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            <button
              onClick={() => {
                onOpenChangePassword();
                onCloseMobile();
              }}
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
            >
              <KeyRound className="h-3 w-3" />
              Đổi MK
            </button>
            <button
              onClick={() => {
                onOpenAccountSwitcher();
                onCloseMobile();
              }}
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
            >
              <RefreshCw className="h-3 w-3" />
              Đổi TK
            </button>
          </div>
          <button
            onClick={() => {
              onLogout();
              onCloseMobile();
            }}
            className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200/80 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="h-3 w-3" />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Danh mục công văn
        </p>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? 'text-indigo-600'
                        : item.id === 'due' && counts.overdueOrToday > 0
                        ? 'text-rose-500'
                        : item.id === 'pending_approval' &&
                          counts.pendingApproval > 0
                        ? 'text-purple-500'
                        : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                    item.badgeTone === 'danger' && item.count > 0
                      ? 'bg-rose-100 text-rose-700'
                      : item.badgeTone === 'purple' && item.count > 0
                      ? 'bg-purple-100 text-purple-700'
                      : item.badgeTone === 'success'
                      ? 'bg-emerald-100 text-emerald-700'
                      : isActive
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* System Administration Section */}
        <p className="px-3 mt-5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Hệ thống &amp; Phân quyền
        </p>
        <button
          onClick={() => {
            if (!canManageUsers) return;
            onSelectTab('admin');
            onCloseMobile();
          }}
          disabled={!canManageUsers}
          title={
            canManageUsers
              ? 'Quản lý tài khoản và ma trận phân quyền'
              : 'Chỉ Quản trị viên hoặc Hiệu trưởng có quyền truy cập'
          }
          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all ${
            !canManageUsers
              ? 'cursor-not-allowed text-slate-400 opacity-75'
              : activeTab === 'admin'
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-300/60'
              : 'text-slate-700 hover:bg-amber-50/50 hover:text-amber-900'
          }`}
        >
          <span className="flex items-center gap-2.5 truncate">
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${
                activeTab === 'admin'
                  ? 'text-amber-600'
                  : canManageUsers
                  ? 'text-amber-500'
                  : 'text-slate-300'
              }`}
            />
            <span className="truncate">Quản trị phân quyền</span>
          </span>
          {!canManageUsers && <Lock className="h-3.5 w-3.5 text-slate-300" />}
        </button>

        {/* Completion progress widget */}
        <div className="mt-5 rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600">Tiến độ hoàn thành</span>
            <span className="font-bold text-emerald-700 tabular-nums">
              {completionRate}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Đã xong <strong className="text-slate-700">{counts.completed}</strong> /{' '}
            <strong className="text-slate-700">{counts.all}</strong> công văn
          </p>
        </div>

        {/* Data utilities */}
        {(canExport || canImport) && (
          <>
            <p className="px-3 mt-5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Dữ liệu &amp; Báo cáo
            </p>
            <div className="space-y-1">
              {canExport && (
                <>
                  <button
                    onClick={onExportCSV}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                    Xuất Excel (CSV)
                  </button>
                  <button
                    onClick={onExportJSON}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <Download className="h-4 w-4 text-slate-400" />
                    Sao lưu dữ liệu (JSON)
                  </button>
                </>
              )}
              {canImport && (
                <>
                  <button
                    onClick={onImportJSON}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <Upload className="h-4 w-4 text-slate-400" />
                    Nhập từ file JSON
                  </button>
                  <button
                    onClick={onResetSample}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                  >
                    <RotateCcw className="h-4 w-4 text-slate-400" />
                    Tạo lại dữ liệu mẫu
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Footer note */}
      <div className="border-t border-slate-100 px-4 py-3 text-[11px] text-slate-400">
        Dữ liệu tự động lưu trên trình duyệt.
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-68 lg:shrink-0">{content}</aside>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{content}</div>
        </div>
      )}
    </>
  );
}
