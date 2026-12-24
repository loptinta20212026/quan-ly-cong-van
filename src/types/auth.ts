export type UserRole = 'principal' | 'vice_principal' | 'clerk';

export type PermissionKey =
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve'
  | 'assign'
  | 'complete'
  | 'export'
  | 'import'
  | 'manage_users';

export type RolePermissionsMap = Record<UserRole, Record<PermissionKey, boolean>>;

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: UserRole;
  title: string; // e.g. "Hiệu trưởng", "Hiệu phó chuyên môn", "Văn thư lưu trữ"
  department: string;
  active: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
}
