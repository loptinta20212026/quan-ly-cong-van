import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Filter,
  Kanban,
  Menu,
  Plus,
  Search,
  Stamp,
  Table2,
  Undo2,
  X,
} from 'lucide-react';
import {
  AuditLogEntry,
  PermissionKey,
  RolePermissionsMap,
  UserAccount,
  UserRole,
} from './types/auth';
import {
  ActiveTab,
  DeadlineState,
  Dispatch,
  DispatchPriority,
  DispatchStatus,
  SortOption,
  ViewMode,
} from './types/dispatch';
import {
  formatTodayLongVN,
  getDeadlineInfo,
  getDeadlineUrgencyWeight,
  getTodayISO,
} from './utils/dateUtils';
import { createSampleDispatches } from './utils/sampleData';
import {
  exportDispatchesToCSV,
  exportDispatchesToJSON,
} from './utils/exportUtils';
import {
  createDefaultRolePermissions,
  createDefaultUsers,
  hasPermission,
  PERMISSION_DEFINITIONS,
  ROLE_LABELS,
} from './utils/rbac';
import { RoleBadge } from './components/Badges';
import { Sidebar } from './components/Sidebar';
import { SummaryCards } from './components/SummaryCards';
import { DispatchTable } from './components/DispatchTable';
import { DeadlineBoard } from './components/DeadlineBoard';
import { DispatchModal } from './components/DispatchModal';
import { DispatchDetailDrawer } from './components/DispatchDetailDrawer';
import { AccountSwitcherModal } from './components/AccountSwitcherModal';
import { AdminPermissionsView } from './components/AdminPermissionsView';
import { LoginScreen } from './components/LoginScreen';
import { ChangePasswordModal } from './components/ChangePasswordModal';

const DISPATCH_STORAGE_KEY = 'so_cong_van_dispatches_v3';
const USERS_STORAGE_KEY = 'so_cong_van_users_v2';
const SESSION_USER_STORAGE_KEY = 'so_cong_van_session_user_v2';
const PERMISSIONS_STORAGE_KEY = 'so_cong_van_role_permissions_v2';
const AUDIT_LOGS_STORAGE_KEY = 'so_cong_van_audit_logs_v2';

interface ToastState {
  message: string;
  undoAction?: () => void;
}

function loadInitialDispatches(): Dispatch[] {
  try {
    const raw = localStorage.getItem(DISPATCH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((d) => ({
          ...d,
          approvalStatus: d.approvalStatus || 'approved',
        }));
      }
    }
  } catch {
    // Fallback
  }
  return createSampleDispatches();
}

function loadInitialUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback
  }
  return createDefaultUsers();
}

function loadInitialPermissions(): RolePermissionsMap {
  try {
    const raw = localStorage.getItem(PERMISSIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.admin &&
        parsed.principal &&
        parsed.vice_principal &&
        parsed.clerk
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback
  }
  return createDefaultRolePermissions();
}

function loadInitialAuditLogs(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(AUDIT_LOGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback
  }
  return [
    {
      id: 'log-init-1',
      timestamp: new Date().toISOString(),
      actorId: 'user-admin',
      actorName: 'Quản trị Hệ thống',
      actorRole: 'admin',
      action: 'khởi tạo 4 tài khoản và phân quyền cho',
      target:
        'Quản trị viên, Hiệu trưởng Phạm Thị Phương Lê, Hiệu phó Nguyễn Minh Hào, Văn thư Đặng Thị Lê',
    },
  ];
}

export default function App() {
  const [dispatches, setDispatches] = useState<Dispatch[]>(loadInitialDispatches);
  const [users, setUsers] = useState<UserAccount[]>(loadInitialUsers);
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_USER_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [rolePermissions, setRolePermissions] = useState<RolePermissionsMap>(
    loadInitialPermissions
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(
    loadInitialAuditLogs
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [deadlineFilter, setDeadlineFilter] = useState<'all' | DeadlineState>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | DispatchPriority>('all');
  const [sortBy, setSortBy] = useState<SortOption>('deadline_asc');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [accountSwitcherOpen, setAccountSwitcherOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [editingDispatch, setEditingDispatch] = useState<Dispatch | null>(null);
  const [viewingDispatchId, setViewingDispatchId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const todayISO = getTodayISO();

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    return users.find((u) => u.id === currentUserId && u.active) || null;
  }, [users, currentUserId]);

  // Derived permissions for the active user
  const perms = useMemo(
    () => ({
      create: hasPermission(currentUser, rolePermissions, 'create'),
      edit: hasPermission(currentUser, rolePermissions, 'edit'),
      delete: hasPermission(currentUser, rolePermissions, 'delete'),
      approve: hasPermission(currentUser, rolePermissions, 'approve'),
      assign: hasPermission(currentUser, rolePermissions, 'assign'),
      complete: hasPermission(currentUser, rolePermissions, 'complete'),
      export: hasPermission(currentUser, rolePermissions, 'export'),
      import: hasPermission(currentUser, rolePermissions, 'import'),
      manageUsers: hasPermission(currentUser, rolePermissions, 'manage_users'),
    }),
    [currentUser, rolePermissions]
  );

  useEffect(() => {
    if (activeTab === 'admin' && !perms.manageUsers) {
      setActiveTab('all');
    }
  }, [activeTab, perms.manageUsers]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(DISPATCH_STORAGE_KEY, JSON.stringify(dispatches));
    } catch {
      // Ignore
    }
  }, [dispatches]);

  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // Ignore
    }
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(SESSION_USER_STORAGE_KEY, currentUser.id);
      } else {
        localStorage.removeItem(SESSION_USER_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(
        PERMISSIONS_STORAGE_KEY,
        JSON.stringify(rolePermissions)
      );
    } catch {
      // Ignore
    }
  }, [rolePermissions]);

  useEffect(() => {
    try {
      localStorage.setItem(AUDIT_LOGS_STORAGE_KEY, JSON.stringify(auditLogs));
    } catch {
      // Ignore
    }
  }, [auditLogs]);

  const appendAuditLog = (
    action: string,
    target: string,
    actorOverride?: UserAccount
  ) => {
    const actor = actorOverride || currentUser;
    if (!actor) return;
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action,
      target,
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 100));
  };

  const showToast = (message: string, undoAction?: () => void) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, undoAction });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 5000);
  };

  // Compute global statistics
  const stats = useMemo(() => {
    let overdue = 0;
    let dueToday = 0;
    let dueSoon = 0;
    let completed = 0;
    let incoming = 0;
    let outgoing = 0;
    let pendingApproval = 0;
    let myTasks = 0;

    for (const d of dispatches) {
      if (d.type === 'incoming') incoming++;
      else outgoing++;

      if (d.approvalStatus === 'waiting_approval' && d.status !== 'completed') {
        pendingApproval++;
      }

      if (
        currentUser &&
        d.assignedUserId === currentUser.id &&
        d.status !== 'completed'
      ) {
        myTasks++;
      }

      const dl = getDeadlineInfo(d, todayISO);
      if (dl.state === 'completed') completed++;
      else if (dl.state === 'overdue') overdue++;
      else if (dl.state === 'due_today') dueToday++;
      else if (dl.state === 'due_soon') dueSoon++;
    }

    return {
      total: dispatches.length,
      overdue,
      dueToday,
      dueSoon,
      inProgressActive: dispatches.length - completed,
      completed,
      incoming,
      outgoing,
      pendingApproval,
      myTasks,
      dueCombined: overdue + dueToday + dueSoon,
      overdueOrToday: overdue + dueToday,
    };
  }, [dispatches, todayISO, currentUser]);

  // Suggest next register numbers based on highest existing sequence number
  const { suggestedIncomingReg, suggestedOutgoingReg } = useMemo(() => {
    const getNextSeq = (type: 'incoming' | 'outgoing') => {
      const items = dispatches.filter((d) => d.type === type);
      let maxNum = items.length;
      for (const item of items) {
        const match = item.registerNumber.match(/(\d+)$/);
        if (match) {
          const n = parseInt(match[1], 10);
          if (n > maxNum) maxNum = n;
        }
      }
      return maxNum + 1;
    };
    return {
      suggestedIncomingReg: `ĐẾN-${String(getNextSeq('incoming')).padStart(3, '0')}`,
      suggestedOutgoingReg: `ĐI-${String(getNextSeq('outgoing')).padStart(3, '0')}`,
    };
  }, [dispatches]);

  // Filter and sort dispatches
  const filteredDispatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = dispatches.filter((d) => {
      const dl = getDeadlineInfo(d, todayISO);

      if (activeTab === 'incoming' && d.type !== 'incoming') return false;
      if (activeTab === 'outgoing' && d.type !== 'outgoing') return false;
      if (activeTab === 'completed' && d.status !== 'completed') return false;
      if (
        activeTab === 'pending_approval' &&
        (d.approvalStatus !== 'waiting_approval' || d.status === 'completed')
      ) {
        return false;
      }
      if (
        activeTab === 'my_tasks' &&
        (!currentUser || d.assignedUserId !== currentUser.id)
      ) {
        return false;
      }
      if (
        activeTab === 'due' &&
        dl.state !== 'overdue' &&
        dl.state !== 'due_today' &&
        dl.state !== 'due_soon'
      ) {
        return false;
      }

      if (deadlineFilter !== 'all' && dl.state !== deadlineFilter) {
        return false;
      }

      if (priorityFilter !== 'all' && d.priority !== priorityFilter) {
        return false;
      }

      if (q) {
        const haystack = [
          d.documentNumber,
          d.registerNumber,
          d.title,
          d.organization,
          d.assignee,
          d.notes,
          d.leadershipDirective || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'deadline_asc') {
        const wa = getDeadlineUrgencyWeight(a, todayISO);
        const wb = getDeadlineUrgencyWeight(b, todayISO);
        if (wa !== wb) return wa - wb;
        return b.issueDate.localeCompare(a.issueDate);
      }
      if (sortBy === 'issue_desc') {
        return b.issueDate.localeCompare(a.issueDate);
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [
    dispatches,
    activeTab,
    deadlineFilter,
    priorityFilter,
    searchQuery,
    sortBy,
    todayISO,
    currentUser,
  ]);

  const viewingDispatch = useMemo(
    () => dispatches.find((d) => d.id === viewingDispatchId) ?? null,
    [dispatches, viewingDispatchId]
  );

  // If not logged in, render LoginScreen
  if (!currentUser) {
    return (
      <LoginScreen
        users={users}
        onLoginSuccess={(user) => {
          setCurrentUserId(user.id);
          setActiveTab('all');
          appendAuditLog('đã đăng nhập hệ thống', user.username, user);
          showToast(`Xin chào ${user.fullName} (${ROLE_LABELS[user.role]})`);
        }}
      />
    );
  }

  // Handlers
  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setDeadlineFilter('all');
  };

  const handleSelectUser = (user: UserAccount) => {
    setCurrentUserId(user.id);
    setActiveTab('all');
    appendAuditLog('đã chuyển đăng nhập sang tài khoản', user.username, user);
    showToast(
      `Đã đăng nhập tài khoản ${user.fullName} (${ROLE_LABELS[user.role]})`
    );
  };

  const handleLogout = () => {
    appendAuditLog('đã đăng xuất khỏi hệ thống', currentUser.username);
    setCurrentUserId(null);
    setViewingDispatchId(null);
    setModalOpen(false);
    setActiveTab('all');
  };

  const handleChangeOwnPassword = (newPassword: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id ? { ...u, password: newPassword } : u
      )
    );
    appendAuditLog('đã tự đổi mật khẩu tài khoản', currentUser.username);
    showToast('Đổi mật khẩu cá nhân thành công!');
  };

  const handleSaveDispatch = (
    data: Omit<Dispatch, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const nowISO = new Date().toISOString();
    if (existingId) {
      if (!perms.edit) {
        showToast('Bạn không có quyền chỉnh sửa công văn.');
        return;
      }
      setDispatches((prev) =>
        prev.map((item) =>
          item.id === existingId
            ? { ...item, ...data, updatedAt: nowISO }
            : item
        )
      );
      appendAuditLog('đã cập nhật công văn', data.documentNumber);
      showToast(`Đã cập nhật công văn ${data.documentNumber}`);
    } else {
      if (!perms.create) {
        showToast('Bạn không có quyền thêm công văn mới.');
        return;
      }
      const created: Dispatch = {
        ...data,
        id: `cv-${Date.now()}`,
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      setDispatches((prev) => [created, ...prev]);
      appendAuditLog('đã thêm công văn mới', data.documentNumber);
      showToast(`Đã thêm công văn ${data.documentNumber}`);
    }
    setModalOpen(false);
    setEditingDispatch(null);
  };

  const handleToggleComplete = (target: Dispatch) => {
    if (!perms.complete) {
      showToast('Vai trò của bạn không có quyền đánh dấu hoàn thành.');
      return;
    }
    const wasCompleted = target.status === 'completed';
    const previousStatus = target.status;
    const previousCompletedAt = target.completedAt;
    const nextStatus: DispatchStatus = wasCompleted ? 'in_progress' : 'completed';
    const nextCompletedAt = wasCompleted ? undefined : getTodayISO();

    setDispatches((prev) =>
      prev.map((d) =>
        d.id === target.id
          ? {
              ...d,
              status: nextStatus,
              completedAt: nextCompletedAt,
              updatedAt: new Date().toISOString(),
            }
          : d
      )
    );

    appendAuditLog(
      wasCompleted ? 'đã mở lại công văn' : 'đã đánh dấu hoàn thành công văn',
      target.documentNumber
    );

    showToast(
      wasCompleted
        ? `Đã mở lại công văn ${target.documentNumber}`
        : `Đã hoàn thành công văn ${target.documentNumber}`,
      () => {
        setDispatches((prev) =>
          prev.map((d) =>
            d.id === target.id
              ? {
                  ...d,
                  status: previousStatus,
                  completedAt: previousCompletedAt,
                  updatedAt: new Date().toISOString(),
                }
              : d
          )
        );
      }
    );
  };

  const handleUpdateStatus = (target: Dispatch, nextStatus: DispatchStatus) => {
    if (nextStatus === 'completed' && !perms.complete) {
      showToast('Vai trò của bạn không có quyền đánh dấu hoàn thành.');
      return;
    }
    setDispatches((prev) =>
      prev.map((d) =>
        d.id === target.id
          ? {
              ...d,
              status: nextStatus,
              completedAt:
                nextStatus === 'completed'
                  ? d.completedAt || getTodayISO()
                  : undefined,
              updatedAt: new Date().toISOString(),
            }
          : d
      )
    );
    appendAuditLog('đã đổi trạng thái công văn', target.documentNumber);
    showToast(`Đã chuyển trạng thái công văn ${target.documentNumber}`);
  };

  const handleUpdateNotes = (target: Dispatch, notes: string) => {
    if (!perms.edit) return;
    setDispatches((prev) =>
      prev.map((d) =>
        d.id === target.id
          ? { ...d, notes, updatedAt: new Date().toISOString() }
          : d
      )
    );
    appendAuditLog('đã cập nhật ghi chú công văn', target.documentNumber);
  };

  const handleApproveDispatch = (
    target: Dispatch,
    directive: string,
    assignedUserId?: string
  ) => {
    if (!perms.approve) {
      showToast('Chỉ Quản trị viên, Hiệu trưởng hoặc Hiệu phó được cấp quyền mới có thể phê duyệt.');
      return;
    }
    const assignedUser = assignedUserId
      ? users.find((u) => u.id === assignedUserId)
      : undefined;

    setDispatches((prev) =>
      prev.map((d) =>
        d.id === target.id
          ? {
              ...d,
              approvalStatus: 'approved',
              leadershipDirective: directive,
              approvedBy: currentUser.fullName,
              approvedAt: getTodayISO(),
              assignedUserId: assignedUser ? assignedUser.id : d.assignedUserId,
              assignee: assignedUser
                ? `${assignedUser.fullName} (${assignedUser.title})`
                : d.assignee,
              status: d.status === 'pending' ? 'in_progress' : d.status,
              updatedAt: new Date().toISOString(),
            }
          : d
      )
    );

    appendAuditLog(
      assignedUser
        ? `đã phê duyệt & giao cho ${assignedUser.fullName} công văn`
        : 'đã phê duyệt & bút phê công văn',
      target.documentNumber
    );
    showToast(`Đã phê duyệt & lưu chỉ đạo cho công văn ${target.documentNumber}`);
  };

  const handleDeleteDispatch = (target: Dispatch) => {
    if (!perms.delete) {
      showToast('Vai trò của bạn không có quyền xóa công văn.');
      return;
    }
    const snapshot = target;
    setDispatches((prev) => prev.filter((d) => d.id !== target.id));
    if (viewingDispatchId === target.id) {
      setViewingDispatchId(null);
    }
    appendAuditLog('đã xóa công văn', target.documentNumber);
    showToast(`Đã xóa công văn ${target.documentNumber}`, () => {
      setDispatches((prev) => [snapshot, ...prev]);
    });
  };

  // Admin handlers
  const handleSaveUser = (
    data: Omit<UserAccount, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (!perms.manageUsers) return;
    if (existingId) {
      setUsers((prev) =>
        prev.map((u) => (u.id === existingId ? { ...u, ...data } : u))
      );
      appendAuditLog(
        'đã cập nhật tài khoản',
        `${data.fullName} (${ROLE_LABELS[data.role]})`
      );
      showToast(`Đã cập nhật tài khoản ${data.fullName}`);
    } else {
      const created: UserAccount = {
        ...data,
        id: `user-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, created]);
      appendAuditLog(
        'đã tạo tài khoản mới',
        `${data.fullName} (${ROLE_LABELS[data.role]})`
      );
      showToast(`Đã tạo tài khoản ${data.fullName}`);
    }
  };

  const handleToggleUserActive = (target: UserAccount) => {
    if (!perms.manageUsers) return;
    const nextActive = !target.active;
    setUsers((prev) =>
      prev.map((u) => (u.id === target.id ? { ...u, active: nextActive } : u))
    );
    appendAuditLog(
      nextActive ? 'đã mở khóa tài khoản' : 'đã khóa tài khoản',
      target.fullName
    );
    showToast(
      nextActive
        ? `Đã mở khóa tài khoản ${target.fullName}`
        : `Đã khóa tài khoản ${target.fullName}`
    );
  };

  const handleTogglePermission = (role: UserRole, key: PermissionKey) => {
    if (!perms.manageUsers || role === 'admin') return;
    const nextVal = !rolePermissions[role][key];
    setRolePermissions((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [key]: nextVal,
      },
    }));
    const permMeta = PERMISSION_DEFINITIONS.find((p) => p.key === key);
    appendAuditLog(
      `${nextVal ? 'đã cấp quyền' : 'đã thu hồi quyền'} "${permMeta?.label || key}" cho vai trò`,
      ROLE_LABELS[role]
    );
    showToast(
      `${nextVal ? 'Đã cấp' : 'Đã tắt'} quyền "${permMeta?.label}" cho ${ROLE_LABELS[role]}`
    );
  };

  const handleResetPermissions = () => {
    if (!perms.manageUsers) return;
    setRolePermissions(createDefaultRolePermissions());
    appendAuditLog('đã khôi phục ma trận phân quyền mặc định cho', 'tất cả vai trò');
    showToast('Đã khôi phục phân quyền mặc định.');
  };

  const handleImportJSONFile = (e: ChangeEvent<HTMLInputElement>) => {
    if (!perms.import) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          showToast('File JSON không đúng định dạng danh sách công văn.');
          return;
        }
        const valid = parsed
          .filter(
            (item) =>
              item &&
              typeof item.documentNumber === 'string' &&
              typeof item.title === 'string'
          )
          .map((item) => ({
            ...item,
            approvalStatus: item.approvalStatus || 'approved',
          }));
        if (valid.length === 0) {
          showToast('Không tìm thấy công văn hợp lệ trong file JSON.');
          return;
        }
        setDispatches(valid);
        appendAuditLog('đã nhập dữ liệu JSON gồm', `${valid.length} công văn`);
        showToast(`Đã nhập thành công ${valid.length} công văn từ file JSON.`);
      } catch {
        showToast('Không thể đọc file JSON. Vui lòng kiểm tra lại định dạng.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetSample = () => {
    if (!perms.import) return;
    const prevSnapshot = dispatches;
    setDispatches(createSampleDispatches());
    appendAuditLog('đã khôi phục', 'dữ liệu công văn mẫu');
    showToast('Đã khôi phục danh sách công văn mẫu.', () => {
      setDispatches(prevSnapshot);
    });
  };

  const activeTabTitle: Record<ActiveTab, string> = {
    all: 'Tất cả công văn đến & đi',
    due: 'Công văn đến hạn & quá hạn',
    pending_approval: 'Công văn chờ lãnh đạo phê duyệt',
    my_tasks: 'Công văn được phân công cho tôi',
    incoming: 'Sổ Công văn đến',
    outgoing: 'Sổ Công văn đi',
    completed: 'Công văn đã hoàn thành',
    admin: 'Quản trị tài khoản & Phân quyền',
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    deadlineFilter !== 'all' ||
    priorityFilter !== 'all';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Hidden JSON import input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportJSONFile}
        className="hidden"
      />

      {/* Sidebar */}
      <Sidebar
        currentUser={currentUser}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        counts={{
          all: stats.total,
          due: stats.dueCombined,
          overdueOrToday: stats.overdueOrToday,
          pendingApproval: stats.pendingApproval,
          myTasks: stats.myTasks,
          incoming: stats.incoming,
          outgoing: stats.outgoing,
          completed: stats.completed,
        }}
        canExport={perms.export}
        canImport={perms.import}
        canManageUsers={perms.manageUsers}
        onOpenAccountSwitcher={() => setAccountSwitcherOpen(true)}
        onOpenChangePassword={() => setChangePasswordOpen(true)}
        onLogout={handleLogout}
        onExportCSV={() => {
          if (!perms.export) return;
          exportDispatchesToCSV(filteredDispatches);
          appendAuditLog(
            'đã xuất báo cáo Excel (CSV)',
            `${filteredDispatches.length} công văn`
          );
          showToast(
            `Đã xuất ${filteredDispatches.length} công văn ra file Excel (CSV).`
          );
        }}
        onExportJSON={() => {
          if (!perms.export) return;
          exportDispatchesToJSON(dispatches);
          showToast('Đã sao lưu toàn bộ dữ liệu ra file JSON.');
        }}
        onImportJSON={() => fileInputRef.current?.click()}
        onResetSample={handleResetSample}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Mở menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
                  {activeTabTitle[activeTab]}
                </h2>
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5 text-indigo-500" />
                  Hôm nay:{' '}
                  <strong className="font-medium text-slate-700">
                    {formatTodayLongVN()}
                  </strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Current user pill in top bar */}
              <button
                onClick={() => setAccountSwitcherOpen(true)}
                className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-white transition-colors"
                title="Đăng nhập tài khoản khác"
              >
                <RoleBadge role={currentUser.role} />
                <span className="max-w-[160px] truncate">
                  {currentUser.fullName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {perms.create && activeTab !== 'admin' && (
                <button
                  onClick={() => {
                    setEditingDispatch(null);
                    setModalOpen(true);
                  }}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 hover:bg-indigo-700 transition-all active:scale-[0.98]"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span className="hidden sm:inline">Thêm công văn</span>
                  <span className="sm:hidden">Thêm mới</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-5 sm:px-6">
          {activeTab === 'admin' && perms.manageUsers ? (
            <AdminPermissionsView
              users={users}
              currentUser={currentUser}
              rolePermissions={rolePermissions}
              auditLogs={auditLogs}
              onSaveUser={handleSaveUser}
              onToggleUserActive={handleToggleUserActive}
              onTogglePermission={handleTogglePermission}
              onResetPermissions={handleResetPermissions}
            />
          ) : (
            <>
              {/* Urgent Alert Banner + Pending Approval Banner */}
              <div className="space-y-3">
                {stats.overdueOrToday > 0 && (
                  <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 via-orange-50/70 to-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-rose-900">
                          Cần chú ý xử lý gấp!
                        </p>
                        <p className="text-xs text-rose-800/90 mt-0.5">
                          Hiện có{' '}
                          {stats.overdue > 0 && (
                            <>
                              <strong className="font-bold text-rose-700">
                                {stats.overdue} công văn quá hạn
                              </strong>
                              {stats.dueToday > 0 ? ' và ' : ''}
                            </>
                          )}
                          {stats.dueToday > 0 && (
                            <strong className="font-bold text-orange-700">
                              {stats.dueToday} công văn đến hạn hôm nay
                            </strong>
                          )}
                          . Hãy kiểm tra và đánh dấu hoàn thành khi xử lý xong.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('due');
                        setDeadlineFilter('all');
                      }}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
                    >
                      Xem ngay
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {perms.approve &&
                  stats.pendingApproval > 0 &&
                  activeTab !== 'pending_approval' && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50/90 via-indigo-50/40 to-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                          <Stamp className="h-4 w-4" />
                        </div>
                        <p className="text-xs text-purple-900">
                          Có{' '}
                          <strong className="font-bold">
                            {stats.pendingApproval} công văn
                          </strong>{' '}
                          đang chờ Ban Giám hiệu phê duyệt &amp; bút phê chỉ đạo.
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('pending_approval')}
                        className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-700 transition-colors"
                      >
                        Duyệt ngay
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
              </div>

              {/* Summary KPI Cards */}
              <SummaryCards
                stats={stats}
                onClickOverdueToday={() => {
                  setActiveTab('due');
                  setDeadlineFilter(
                    stats.overdue > 0 ? 'overdue' : 'due_today'
                  );
                }}
                onClickDueSoon={() => {
                  setActiveTab('due');
                  setDeadlineFilter('due_soon');
                }}
                onClickActive={() => {
                  setActiveTab('all');
                  setDeadlineFilter('all');
                  setViewMode('board');
                }}
                onClickCompleted={() => {
                  setActiveTab('completed');
                  setDeadlineFilter('all');
                }}
              />

              {/* Search, Filter & View Switcher Toolbar */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  {/* Search input */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm số hiệu, trích yếu, cơ quan, người phụ trách..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Filters & View Switch */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Filter className="h-3.5 w-3.5" />
                    </div>

                    <select
                      value={deadlineFilter}
                      onChange={(e) =>
                        setDeadlineFilter(
                          e.target.value as 'all' | DeadlineState
                        )
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="all">Mọi tình trạng hạn</option>
                      <option value="overdue">Quá hạn</option>
                      <option value="due_today">Đến hạn hôm nay</option>
                      <option value="due_soon">Sắp đến hạn (1–3 ngày)</option>
                      <option value="on_track">Trong hạn (&gt;3 ngày)</option>
                      <option value="completed">Đã hoàn thành</option>
                      <option value="no_due">Không giới hạn</option>
                    </select>

                    <select
                      value={priorityFilter}
                      onChange={(e) =>
                        setPriorityFilter(
                          e.target.value as 'all' | DispatchPriority
                        )
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="all">Mọi độ khẩn</option>
                      <option value="express">Hỏa tốc</option>
                      <option value="very_urgent">Thượng khẩn</option>
                      <option value="urgent">Khẩn</option>
                      <option value="normal">Thường</option>
                    </select>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="deadline_asc">Ưu tiên hạn gấp nhất</option>
                      <option value="issue_desc">Ngày ban hành mới nhất</option>
                      <option value="updated_desc">Mới cập nhật gần đây</option>
                    </select>

                    {hasActiveFilters && (
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setDeadlineFilter('all');
                          setPriorityFilter('all');
                        }}
                        className="rounded-xl px-2.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                      >
                        Xóa lọc
                      </button>
                    )}

                    {/* View Mode Toggle */}
                    <div className="ml-auto inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5">
                      <button
                        onClick={() => setViewMode('table')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                          viewMode === 'table'
                            ? 'bg-white text-indigo-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Table2 className="h-3.5 w-3.5" />
                        Bảng
                      </button>
                      <button
                        onClick={() => setViewMode('board')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                          viewMode === 'board'
                            ? 'bg-white text-indigo-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Kanban className="h-3.5 w-3.5" />
                        Nhóm theo hạn
                      </button>
                    </div>
                  </div>
                </div>

                {/* Result summary */}
                <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                  <span>
                    Đang hiển thị{' '}
                    <strong className="font-semibold text-slate-800">
                      {filteredDispatches.length}
                    </strong>{' '}
                    công văn
                  </span>
                  <span className="hidden sm:inline">
                    Quyền hiện tại:{' '}
                    <strong className="text-slate-700">
                      {ROLE_LABELS[currentUser.role]}
                    </strong>
                    {perms.approve
                      ? ' • Nhấn vào công văn để phê duyệt & bút phê chỉ đạo'
                      : ' • Nhấn vào công văn để xem bút phê lãnh đạo & cập nhật tiến độ'}
                  </span>
                </div>
              </div>

              {/* Main List / Board */}
              {viewMode === 'table' ? (
                <DispatchTable
                  dispatches={filteredDispatches}
                  todayISO={todayISO}
                  canEdit={perms.edit}
                  canDelete={perms.delete}
                  canComplete={perms.complete}
                  onToggleComplete={handleToggleComplete}
                  onView={(d) => setViewingDispatchId(d.id)}
                  onEdit={(d) => {
                    setEditingDispatch(d);
                    setModalOpen(true);
                  }}
                  onDelete={handleDeleteDispatch}
                />
              ) : (
                <DeadlineBoard
                  dispatches={filteredDispatches}
                  todayISO={todayISO}
                  canEdit={perms.edit}
                  canComplete={perms.complete}
                  onToggleComplete={handleToggleComplete}
                  onView={(d) => setViewingDispatchId(d.id)}
                  onEdit={(d) => {
                    setEditingDispatch(d);
                    setModalOpen(true);
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Modal */}
      <DispatchModal
        open={modalOpen}
        editingDispatch={editingDispatch}
        users={users}
        currentUser={currentUser}
        canApprove={perms.approve}
        canAssign={perms.assign}
        suggestedIncomingReg={suggestedIncomingReg}
        suggestedOutgoingReg={suggestedOutgoingReg}
        onClose={() => {
          setModalOpen(false);
          setEditingDispatch(null);
        }}
        onSave={handleSaveDispatch}
      />

      {/* Detail Slide-over Drawer */}
      <DispatchDetailDrawer
        dispatch={viewingDispatch}
        todayISO={todayISO}
        users={users}
        canEdit={perms.edit}
        canDelete={perms.delete}
        canComplete={perms.complete}
        canApprove={perms.approve}
        canAssign={perms.assign}
        onClose={() => setViewingDispatchId(null)}
        onUpdateStatus={handleUpdateStatus}
        onUpdateNotes={handleUpdateNotes}
        onApproveDispatch={handleApproveDispatch}
        onEdit={(d) => {
          setViewingDispatchId(null);
          setEditingDispatch(d);
          setModalOpen(true);
        }}
        onDelete={handleDeleteDispatch}
      />

      {/* Account Switcher / Login Modal */}
      <AccountSwitcherModal
        open={accountSwitcherOpen}
        users={users}
        currentUser={currentUser}
        onClose={() => setAccountSwitcherOpen(false)}
        onSelectUser={handleSelectUser}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        open={changePasswordOpen}
        currentUser={currentUser}
        onClose={() => setChangePasswordOpen(false)}
        onChangePassword={handleChangeOwnPassword}
      />

      {/* Toast Notification with Undo */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button
              onClick={() => {
                toast.undoAction?.();
                setToast(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-amber-300 hover:bg-white/25"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Hoàn tác
            </button>
          )}
          <button
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
