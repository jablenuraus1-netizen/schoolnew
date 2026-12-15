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

export function getCapabilityDenialMessage(cap: AdminCapability, isBangla = false): string {
  const labels: Record<AdminCapability, { en: string; bn: string }> = {
    manage_finances: { en: "Only Admin can modify fee structures or financial records.", bn: "শুধুমাত্র অ্যাডমিন ফি স্ট্রাকচার বা আর্থিক রেকর্ড পরিবর্তন করতে পারেন।" },
    manage_staff: { en: "Only Admin can manage faculty, staff, or payroll records.", bn: "শুধুমাত্র অ্যাডমিন শিক্ষক, স্টাফ বা বেতন রেকর্ড পরিচালনা করতে পারেন।" },
    manage_admissions: { en: "Requires Admin or Staff permission to process admissions.", bn: "ভর্তি প্রক্রিয়া পরিচালনা করতে অ্যাডমিন বা স্টাফ অনুমতি প্রয়োজন।" },
    manage_system: { en: "Only Admin can change system settings or run full backups.", bn: "শুধুমাত্র অ্যাডমিন সিস্টেম সেটিংস পরিবর্তন বা সম্পূর্ণ ব্যাকআপ নিতে পারেন।" },
    manage_records: { en: "Requires Admin, Staff, or Teacher permission to edit academic records.", bn: "একাডেমিক রেকর্ড সম্পাদনা করতে অ্যাডমিন, স্টাফ বা শিক্ষকের অনুমতি প্রয়োজন।" },
  };
  return isBangla ? labels[cap].bn : labels[cap].en;
}
