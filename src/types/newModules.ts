import type { SchoolRole } from "./permissions";

/**
 * High-value school modules that extend the core workspace,
 * academics, finance, operations, and RBAC governance areas.
 */
export type PlannedModuleKey =
  | "gradebook_transcripts"
  | "lesson_plans"
  | "fee_ledger_scholarships"
  | "staff_payroll"
  | "visitor_gate_pass"
  | "asset_maintenance"
  | "transport_dorm_rollcall"
  | "role_permission_matrix"
  | "audit_log_center";

export interface SchoolModuleDefinition {
  key: PlannedModuleKey;
  titleEn: string;
  titleBn: string;
  section: "Academics" | "Finance" | "Operations" | "Governance";
  minRole: SchoolRole;
  summary: string;
}

export const PLANNED_SCHOOL_MODULES: SchoolModuleDefinition[] = [
  {
    key: "gradebook_transcripts",
    titleEn: "Gradebook & Transcripts",
    titleBn: "নম্বরপত্র ও ট্রান্সক্রিপ্ট",
    section: "Academics",
    minRole: "teacher",
    summary: "Term marks, exam weightings, GPA calculation, and printable report cards."
  },
  {
    key: "lesson_plans",
    titleEn: "Lesson Plans & Syllabus",
    titleBn: "পাঠ পরিকল্পনা ও সিলেবাস",
    section: "Academics",
    minRole: "teacher",
    summary: "Subject pacing, syllabus completion tracking, and principal review."
  },
  {
    key: "fee_ledger_scholarships",
    titleEn: "Fee Ledger & Waivers",
    titleBn: "ফি লেজার ও বৃত্তি",
    section: "Finance",
    minRole: "principal",
    summary: "Tuition plans, sibling/merit waivers, receipts, and overdue balances."
  },
  {
    key: "staff_payroll",
    titleEn: "Staff Payroll",
    titleBn: "বেতন ও ভাতা",
    section: "Finance",
    minRole: "admin",
    summary: "Salary structures, leave/attendance adjustments, and monthly pay runs."
  },
  {
    key: "visitor_gate_pass",
    titleEn: "Visitor & Gate Pass",
    titleBn: "অতিথি ও গেট পাস",
    section: "Operations",
    minRole: "teacher",
    summary: "Campus entry/exit log and parent pickup authorizations."
  },
  {
    key: "asset_maintenance",
    titleEn: "Assets & Maintenance",
    titleBn: "সম্পদ ও রক্ষণাবেক্ষণ",
    section: "Operations",
    minRole: "principal",
    summary: "Equipment tracking, lab/classroom inventory audits, and repair tickets."
  },
  {
    key: "transport_dorm_rollcall",
    titleEn: "Bus & Dorm Roll Call",
    titleBn: "বাস ও হোস্টেল হাজিরা",
    section: "Operations",
    minRole: "teacher",
    summary: "Route boarding checks and residential room roll calls."
  },
  {
    key: "role_permission_matrix",
    titleEn: "Role Permission Matrix",
    titleBn: "রোল ও অনুমতি ম্যাট্রিক্স",
    section: "Governance",
    minRole: "admin",
    summary: "Inspect and configure access levels across Parent (10) to Admin (100)."
  },
  {
    key: "audit_log_center",
    titleEn: "Audit & Activity Log",
    titleBn: "অডিট ও কার্যক্রম লগ",
    section: "Governance",
    minRole: "principal",
    summary: "Track role switches, record edits, and administrative actions."
  }
];
