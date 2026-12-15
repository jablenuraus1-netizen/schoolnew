export type SchoolRole = 'parent' | 'student' | 'teacher' | 'principal' | 'admin';

export const ROLE_LEVEL: Record<SchoolRole, number> = {
  parent: 10,
  student: 20,
  teacher: 40,
  principal: 70,
  admin: 100,
};

export type PermissionAction =
  | 'view:dashboard'
  | 'view:own_records'
  | 'view:class_records'
  | 'edit:grades_attendance'
  | 'manage:staff_and_students'
  | 'manage:school_settings'
  | 'manage:system_and_backups';

export const ROLE_PERMISSIONS: Record<SchoolRole, PermissionAction[]> = {
  parent: ['view:dashboard', 'view:own_records'],
  student: ['view:dashboard', 'view:own_records'],
  teacher: ['view:dashboard', 'view:class_records', 'edit:grades_attendance'],
  principal: [
    'view:dashboard',
    'view:own_records',
    'view:class_records',
    'edit:grades_attendance',
    'manage:staff_and_students',
    'manage:school_settings',
  ],
  admin: [
    'view:dashboard',
    'view:own_records',
    'view:class_records',
    'edit:grades_attendance',
    'manage:staff_and_students',
    'manage:school_settings',
    'manage:system_and_backups',
  ],
};

export function isSchoolRole(value: unknown): value is SchoolRole {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(ROLE_LEVEL, value)
  );
}

export function hasMinLevel(role: SchoolRole, minRole: SchoolRole): boolean {
  return ROLE_LEVEL[role] >= ROLE_LEVEL[minRole];
}

export function hasPermission(role: SchoolRole, action: PermissionAction): boolean {
  return ROLE_PERMISSIONS[role].includes(action);
}
