import type { UserRole } from '../context/AuthContext';

export type AdminCapability = 'manage_finances' | 'manage_staff' | 'manage_admissions' | 'manage_system' | 'manage_records';

const ROLE_CAPABILITIES: Record<UserRole, AdminCapability[]> = {
  admin: ['manage_finances', 'manage_staff', 'manage_admissions', 'manage_system', 'manage_records'],
  staff: ['manage_admissions', 'manage_records'],
  teacher: ['manage_records'],
  worker: [],
  student: [],
  parent: [],
};

export function isAdminRole(role?: string | null): boolean {
  return (role || 'admin') === 'admin';
}

export function hasCapability(role: string | null | undefined, cap: AdminCapability): boolean {
  const normalized = (role || 'admin') as UserRole;
  return (ROLE_CAPABILITIES[normalized] || []).includes(cap);
}
