import { FormEvent, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  History,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Unlock,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  AuditLogEntry,
  PermissionKey,
  RolePermissionsMap,
  UserAccount,
  UserRole,
} from '../types/auth';
import {
  PERMISSION_DEFINITIONS,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
} from '../utils/rbac';
import { RoleBadge } from './Badges';

interface AdminPermissionsViewProps {
  users: UserAccount[];
  currentUser: UserAccount;
  rolePermissions: RolePermissionsMap;
  auditLogs: AuditLogEntry[];
  onSaveUser: (
    data: Omit<UserAccount, 'id' | 'createdAt'>,
    existingId?: string
  ) => void;
  onToggleUserActive: (user: UserAccount) => void;
  onTogglePermission: (role: UserRole, key: PermissionKey) => void;
  onResetPermissions: () => void;
}

type AdminSubTab = 'users' | 'matrix' | 'logs';

export function AdminPermissionsView({
  users,
  currentUser,
  rolePermissions,
  auditLogs,
  onSaveUser,
  onToggleUserActive,
  onTogglePermission,
  onResetPermissions,
}: AdminPermissionsViewProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>('users');
  const [showPasswordsInTable, setShowPasswordsInTable] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);

  // User form state
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('clerk');
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [formError, setFormError] = useState('');

  const activeAdminsCount = users.filter(
    (u) => u.role === 'admin' && u.active
  ).length;

  const openCreateUser = () => {
    setEditingUser(null);
    setFullName('');
    setUsername('');
    setPassword('');
    setRole('clerk');
    setTitle('Văn thư');
    setDepartment('Văn phòng Nhà trường');
    setFormError('');
    setUserModalOpen(true);
  };

  const openEditUser = (u: UserAccount) => {
    setEditingUser(u);
    setFullName(u.fullName);
    setUsername(u.username);
    setPassword(u.password);
    setRole(u.role);
    setTitle(u.title);
    setDepartment(u.department);
    setFormError('');
    setUserModalOpen(true);
  };

  const handleSubmitUser = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanUsername = username.trim().toLowerCase();
    if (!fullName.trim()) {
      setFormError('Vui lòng nhập họ và tên.');
      return;
    }
    if (!cleanUsername) {
      setFormError('Vui lòng nhập tên đăng nhập.');
      return;
    }
    if (password.trim().length < 4) {
      setFormError('Mật khẩu phải có ít nhất 4 ký tự.');
      return;
    }

    const duplicate = users.find(
      (u) =>
        u.username.toLowerCase() === cleanUsername && u.id !== editingUser?.id
    );
    if (duplicate) {
      setFormError('Tên đăng nhập này đã tồn tại.');
      return;
    }

    if (
      editingUser &&
      editingUser.role === 'admin' &&
      role !== 'admin' &&
      activeAdminsCount <= 1
    ) {
      setFormError('Hệ thống phải có ít nhất 01 tài khoản Quản trị viên đang hoạt động.');
      return;
    }

    onSaveUser(
      {
        fullName: fullName.trim(),
        username: cleanUsername,
        password: password.trim(),
        role,
        title: title.trim() || ROLE_LABELS[role],
        department: department.trim() || 'Văn phòng Nhà trường',
        active: editingUser ? editingUser.active : true,
      },
      editingUser?.id
    );
    setUserModalOpen(false);
  };

  const formatLogTime = (iso: string) => {
    const dt = new Date(iso);
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const mo = String(dt.getMonth() + 1).padStart(2, '0');
    return `${hh}:${mm} • ${dd}/${mo}/${dt.getFullYear()}`;
  };

  const roleSummary: Record<UserRole, number> = {
    admin: users.filter((u) => u.role === 'admin').length,
    principal: users.filter((u) => u.role === 'principal').length,
    vice_principal: users.filter((u) => u.role === 'vice_principal').length,
    clerk: users.filter((u) => u.role === 'clerk').length,
  };

  return (
    <div className="space-y-5">
      {/* Role overview cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {(['admin', 'principal', 'vice_principal', 'clerk'] as UserRole[]).map(
          (r) => (
            <div
              key={r}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <RoleBadge role={r} />
                <span className="text-sm font-bold text-slate-800 tabular-nums">
                  {roleSummary[r]} TK
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                {ROLE_DESCRIPTIONS[r]}
              </p>
            </div>
          )
        )}
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSubTab('users')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              subTab === 'users'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="h-4 w-4" />
            Tài khoản cán bộ ({users.length})
          </button>
          <button
            onClick={() => setSubTab('matrix')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              subTab === 'matrix'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Ma trận phân quyền
          </button>
          <button
            onClick={() => setSubTab('logs')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              subTab === 'logs'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <History className="h-4 w-4" />
            Nhật ký thao tác ({auditLogs.length})
          </button>
        </div>

        {subTab === 'users' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPasswordsInTable((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {showPasswordsInTable ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Ẩn mật khẩu
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Hiện mật khẩu
                </>
              )}
            </button>
            <button
              onClick={openCreateUser}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              Thêm tài khoản
            </button>
          </div>
        )}

        {subTab === 'matrix' && (
          <button
            onClick={onResetPermissions}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Khôi phục mặc định
          </button>
        )}
      </div>

      {/* Sub-tab 1: Users Management */}
      {subTab === 'users' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 pr-3">Cán bộ / Tài khoản</th>
                  <th className="py-3 px-3">Mật khẩu</th>
                  <th className="py-3 px-3">Vai trò phân quyền</th>
                  <th className="py-3 px-3">Chức vụ &amp; Đơn vị</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 pl-3 pr-5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u.id === currentUser.id;
                  const isLastActiveAdmin =
                    u.role === 'admin' && u.active && activeAdminsCount <= 1;

                  return (
                    <tr
                      key={u.id}
                      className={`hover:bg-slate-50/80 ${
                        !u.active ? 'bg-slate-50/60 opacity-75' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="font-semibold text-slate-900">
                          {u.fullName}{' '}
                          {isSelf && (
                            <span className="ml-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                              Bạn
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          Tài khoản:{' '}
                          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-800">
                            {u.username}
                          </code>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <code className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          {showPasswordsInTable ? u.password : '••••••••'}
                        </code>
                      </td>
                      <td className="py-3.5 px-3">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="text-xs font-medium text-slate-800">
                          {u.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          {u.department}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        {u.active ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Đang hoạt động
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                            <Lock className="h-3 w-3" />
                            Đã khóa
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditUser(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Sửa / Đổi MK
                          </button>
                          <button
                            disabled={isSelf || isLastActiveAdmin}
                            onClick={() => onToggleUserActive(u)}
                            title={
                              isSelf
                                ? 'Không thể khóa tài khoản đang đăng nhập'
                                : isLastActiveAdmin
                                ? 'Phải giữ ít nhất 1 Quản trị viên hoạt động'
                                : u.active
                                ? 'Khóa tài khoản'
                                : 'Mở khóa tài khoản'
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                              isSelf || isLastActiveAdmin
                                ? 'cursor-not-allowed border-slate-200 text-slate-300'
                                : u.active
                                ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            {u.active ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                Khóa
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3.5 w-3.5" />
                                Mở khóa
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 2: Role Permissions Matrix */}
      {subTab === 'matrix' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/60 px-5 py-3.5">
            <h3 className="text-sm font-bold text-slate-900">
              Bảng phân quyền chi tiết theo chức danh
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Bật/tắt từng quyền cho <strong>Hiệu trưởng</strong>,{' '}
              <strong>Hiệu phó</strong> và <strong>Văn thư</strong> — thay đổi có hiệu lực ngay lập tức. Quyền của{' '}
              <strong>Quản trị viên</strong> luôn được bảo toàn đầy đủ.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-3">Chức năng / Quyền hạn</th>
                  <th className="py-3 px-3 text-center w-32">
                    <RoleBadge role="admin" />
                  </th>
                  <th className="py-3 px-3 text-center w-32">
                    <RoleBadge role="principal" />
                  </th>
                  <th className="py-3 px-3 text-center w-32">
                    <RoleBadge role="vice_principal" />
                  </th>
                  <th className="py-3 px-3 text-center w-32">
                    <RoleBadge role="clerk" />
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PERMISSION_DEFINITIONS.map((perm) => (
                  <tr key={perm.key} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="font-semibold text-slate-900">
                        {perm.label}
                      </div>
                      <div className="text-xs text-slate-500">
                        {perm.description}
                      </div>
                    </td>

                    {/* Admin (locked enabled) */}
                    <td className="py-3.5 px-3 text-center">
                      <span
                        title="Quản trị viên luôn có toàn quyền hệ thống"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-800"
                      >
                        <Check className="h-4 w-4 stroke-[2.5]" />
                      </span>
                    </td>

                    {/* Principal toggle */}
                    <td className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => onTogglePermission('principal', perm.key)}
                        aria-label={`Bật/tắt quyền ${perm.label} cho Hiệu trưởng`}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          rolePermissions.principal[perm.key]
                            ? 'bg-amber-500'
                            : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                            rolePermissions.principal[perm.key]
                              ? 'translate-x-6'
                              : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </td>

                    {/* Vice Principal toggle */}
                    <td className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onTogglePermission('vice_principal', perm.key)
                        }
                        aria-label={`Bật/tắt quyền ${perm.label} cho Hiệu phó`}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          rolePermissions.vice_principal[perm.key]
                            ? 'bg-indigo-600'
                            : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                            rolePermissions.vice_principal[perm.key]
                              ? 'translate-x-6'
                              : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </td>

                    {/* Clerk toggle */}
                    <td className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => onTogglePermission('clerk', perm.key)}
                        aria-label={`Bật/tắt quyền ${perm.label} cho Văn thư`}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          rolePermissions.clerk[perm.key]
                            ? 'bg-teal-600'
                            : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                            rolePermissions.clerk[perm.key]
                              ? 'translate-x-6'
                              : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 3: Audit Logs */}
      {subTab === 'logs' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/60 px-5 py-3.5">
            <h3 className="text-sm font-bold text-slate-900">
              Nhật ký hoạt động hệ thống
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ghi nhận các thao tác đăng nhập, thêm, duyệt, hoàn thành, xóa công văn và thay đổi phân quyền
            </p>
          </div>

          {auditLogs.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Chưa có hoạt động nào được ghi nhận.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <RoleBadge role={log.actorRole} />
                    <strong className="font-semibold text-slate-900">
                      {log.actorName}
                    </strong>
                    <span className="text-slate-600">{log.action}</span>
                    <span className="font-medium text-indigo-700">
                      {log.target}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 tabular-nums shrink-0">
                    {formatLogTime(log.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit User Modal */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setUserModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingUser ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'}
              </h3>
              <button
                onClick={() => setUserModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitUser} className="p-5 space-y-3.5">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Họ và tên <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Phạm Thị Phương Lê"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tên đăng nhập <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="VD: vanthu2"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mật khẩu <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu riêng"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Vai trò phân quyền
                </label>
                <select
                  value={role}
                  onChange={(e) => {
                    const nextRole = e.target.value as UserRole;
                    setRole(nextRole);
                    if (!editingUser) {
                      setTitle(ROLE_LABELS[nextRole]);
                      setDepartment(
                        nextRole === 'admin'
                          ? 'Ban Quản trị Hệ thống'
                          : nextRole === 'clerk'
                          ? 'Văn phòng Nhà trường'
                          : 'Ban Giám hiệu'
                      );
                    }
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="admin">Quản trị viên (Toàn quyền hệ thống)</option>
                  <option value="principal">Hiệu trưởng (Lãnh đạo trường)</option>
                  <option value="vice_principal">Hiệu phó (Ban Giám hiệu)</option>
                  <option value="clerk">Văn thư (Vào sổ &amp; theo dõi)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Chức danh hiển thị
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Hiệu trưởng"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phòng / Tổ
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="VD: Ban Giám hiệu"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {editingUser ? 'Lưu thay đổi' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
