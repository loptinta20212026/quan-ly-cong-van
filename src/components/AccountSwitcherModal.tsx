import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  LogIn,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { UserAccount } from '../types/auth';
import { ROLE_DESCRIPTIONS } from '../utils/rbac';
import { RoleBadge } from './Badges';

interface AccountSwitcherModalProps {
  open: boolean;
  users: UserAccount[];
  currentUser: UserAccount;
  onClose: () => void;
  onSelectUser: (user: UserAccount) => void;
}

export function AccountSwitcherModal({
  open,
  users,
  currentUser,
  onClose,
  onSelectUser,
}: AccountSwitcherModalProps) {
  const [mode, setMode] = useState<'quick' | 'login'>('quick');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const found = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (!found || found.password !== password) {
      setError('Tên đăng nhập hoặc mật khẩu không đúng.');
      return;
    }
    if (!found.active) {
      setError('Tài khoản này đang bị khóa bởi Hiệu trưởng.');
      return;
    }
    onSelectUser(found);
    setUsername('');
    setPassword('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Đăng nhập &amp; Chuyển vai trò
              </h2>
              <p className="text-xs text-slate-500">
                Trải nghiệm phân quyền Hiệu trưởng, Hiệu phó và Văn thư
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="border-b border-slate-100 px-6 pt-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 mb-3">
            <button
              type="button"
              onClick={() => {
                setMode('quick');
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'quick'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Chuyển nhanh tài khoản
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              Đăng nhập bằng mật khẩu
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-4">
          {mode === 'quick' ? (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-500 mb-2">
                Chọn một tài khoản bên dưới để chuyển ngay sang giao diện và quyền hạn tương ứng:
              </p>
              {users.map((u) => {
                const isCurrent = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    disabled={!u.active}
                    onClick={() => {
                      onSelectUser(u);
                      onClose();
                    }}
                    className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                      !u.active
                        ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                        : isCurrent
                        ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {u.fullName}
                          </span>
                          <RoleBadge role={u.role} />
                          {!u.active && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                              <Lock className="h-2.5 w-2.5" />
                              Đã khóa
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {u.title} • {u.department} • Tài khoản:{' '}
                          <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] text-slate-700">
                            {u.username}
                          </code>
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                          {ROLE_DESCRIPTIONS[u.role]}
                        </p>
                      </div>
                      {isCurrent && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                          <CheckCircle2 className="h-3 w-3" />
                          Đang dùng
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tên đăng nhập
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="VD: hieutruong, hieupho1, vanthu"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mật khẩu mặc định: 123"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
                <p className="font-semibold text-slate-700 mb-1">
                  Tài khoản mẫu (mật khẩu mặc định: <code>123</code>):
                </p>
                <ul className="space-y-0.5 text-[11px]">
                  <li>
                    • Hiệu trưởng: <strong>hieutruong</strong>
                  </li>
                  <li>
                    • Hiệu phó: <strong>hieupho1</strong> / <strong>hieupho2</strong>
                  </li>
                  <li>
                    • Văn thư: <strong>vanthu</strong>
                  </li>
                </ul>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <LogIn className="h-4 w-4" />
                  Đăng nhập
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
