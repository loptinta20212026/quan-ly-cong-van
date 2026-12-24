import {
  PermissionKey,
  RolePermissionsMap,
  UserAccount,
  UserRole,
} from '../types/auth';

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Quản trị viên',
  principal: 'Hiệu trưởng',
  vice_principal: 'Hiệu phó',
  clerk: 'Văn thư',
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  admin:
    'Quản trị hệ thống: toàn quyền quản lý tài khoản, đặt lại mật khẩu, cấu hình phân quyền và sao lưu dữ liệu.',
  principal:
    'Lãnh đạo nhà trường: phê duyệt, bút phê chỉ đạo, phân công xử lý, theo dõi tiến độ và quản trị sổ công văn.',
  vice_principal:
    'Ban Giám hiệu: phê duyệt/bút phê công văn, phân công xử lý, cập nhật tiến độ và xuất báo cáo.',
  clerk:
    'Cán bộ Văn thư: tiếp nhận, vào sổ công văn đến/đi, cập nhật trạng thái xử lý và lưu trữ hồ sơ.',
};

export interface PermissionMeta {
  key: PermissionKey;
  label: string;
  description: string;
}

export const PERMISSION_DEFINITIONS: PermissionMeta[] = [
  {
    key: 'create',
    label: 'Thêm công văn mới',
    description: 'Tiếp nhận, vào sổ công văn đến và tạo công văn đi mới',
  },
  {
    key: 'edit',
    label: 'Chỉnh sửa công văn',
    description: 'Cập nhật số hiệu, trích yếu, hạn xử lý và thông tin văn bản',
  },
  {
    key: 'delete',
    label: 'Xóa công văn',
    description: 'Xóa công văn khỏi sổ quản lý',
  },
  {
    key: 'approve',
    label: 'Phê duyệt & Bút phê chỉ đạo',
    description: 'Duyệt công văn chờ lãnh đạo và ghi ý kiến chỉ đạo thực hiện',
  },
  {
    key: 'assign',
    label: 'Phân công người xử lý',
    description: 'Giao công văn cho Hiệu phó, Văn thư hoặc bộ phận phụ trách',
  },
  {
    key: 'complete',
    label: 'Đánh dấu hoàn thành / Mở lại',
    description: 'Chuyển trạng thái xử lý và xác nhận hoàn thành công văn',
  },
  {
    key: 'export',
    label: 'Xuất Excel & Sao lưu JSON',
    description: 'Tải danh sách công văn ra file Excel (CSV) hoặc JSON',
  },
  {
    key: 'import',
    label: 'Nhập dữ liệu & Khôi phục mẫu',
    description: 'Nhập dữ liệu hàng loạt từ file JSON hoặc khôi phục dữ liệu mẫu',
  },
  {
    key: 'manage_users',
    label: 'Quản trị tài khoản & Phân quyền',
    description: 'Thêm/sửa/khóa tài khoản và cấu hình ma trận phân quyền hệ thống',
  },
];

export function createDefaultRolePermissions(): RolePermissionsMap {
  return {
    admin: {
      create: true,
      edit: true,
      delete: true,
      approve: true,
      assign: true,
      complete: true,
      export: true,
      import: true,
      manage_users: true,
    },
    principal: {
      create: true,
      edit: true,
      delete: true,
      approve: true,
      assign: true,
      complete: true,
      export: true,
      import: true,
      manage_users: true,
    },
    vice_principal: {
      create: true,
      edit: true,
      delete: false,
      approve: true,
      assign: true,
      complete: true,
      export: true,
      import: false,
      manage_users: false,
    },
    clerk: {
      create: true,
      edit: true,
      delete: false,
      approve: false,
      assign: false,
      complete: true,
      export: true,
      import: false,
      manage_users: false,
    },
  };
}

export function createDefaultUsers(): UserAccount[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'user-admin',
      username: 'quantri',
      password: 'Admin@2026',
      fullName: 'Quản trị Hệ thống',
      role: 'admin',
      title: 'Quản trị viên',
      department: 'Ban Quản trị Hệ thống',
      active: true,
      createdAt: now,
    },
    {
      id: 'user-principal',
      username: 'phuongle',
      password: 'HT@Le2026',
      fullName: 'Phạm Thị Phương Lê',
      role: 'principal',
      title: 'Hiệu trưởng',
      department: 'Ban Giám hiệu',
      active: true,
      createdAt: now,
    },
    {
      id: 'user-vp-1',
      username: 'minhhao',
      password: 'HP@Hao2026',
      fullName: 'Nguyễn Minh Hào',
      role: 'vice_principal',
      title: 'Hiệu phó',
      department: 'Ban Giám hiệu',
      active: true,
      createdAt: now,
    },
    {
      id: 'user-clerk-1',
      username: 'dangthile',
      password: 'VT@Le2026',
      fullName: 'Đặng Thị Lê',
      role: 'clerk',
      title: 'Văn thư',
      department: 'Văn phòng Nhà trường',
      active: true,
      createdAt: now,
    },
  ];
}

export function hasPermission(
  user: UserAccount | null,
  permissions: RolePermissionsMap,
  key: PermissionKey
): boolean {
  if (!user || !user.active) return false;
  if (user.role === 'admin') return true;
  return Boolean(permissions[user.role]?.[key]);
}
