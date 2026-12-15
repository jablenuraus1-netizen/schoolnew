const fs = require("node:fs");
const path = require("node:path");

const FILE = path.join(process.cwd(), "src", "App.tsx");
const raw = fs.readFileSync(FILE, "utf8");
const lines = raw.replace(/\r\n?/g, "\n").split("\n");

const bodyStart = lines.findIndex(l => /^\s*export\s+default\s+function\s+App\b/.test(l));
if (bodyStart === -1) {
  console.error("Could not find `export default function App`");
  process.exit(1);
}

const body = lines.slice(bodyStart).join("\n");

const header = [
  'import { useCallback, useEffect, useMemo, useRef, useState } from "react";',
  'import { useAuth } from "./context/AuthContext";',
  'import { useSchoolProfile } from "./lib/mediaStorage";',
  'import { StudentPortal } from "./portals/student/StudentPortal";',
  'import { ParentPortal } from "./portals/parent/ParentPortal";',
  'import { StaffPortal } from "./portals/staff/StaffPortal";',
  'import type { CampusBackupCollections } from "./lib/campusBackup";',
  'import type {',
  '  AdmissionApplication,',
  '  Announcement,',
  '  Book,',
  '  BusRoute,',
  '  Club,',
  '  Course,',
  '  DormRoom,',
  '  Exam,',
  '  FacultyMember,',
  '  HomeworkTask,',
  '  IncidentRecord,',
  '  InventoryItem,',
  '  Invoice,',
  '  LeaveRequest,',
  '  MealMenu,',
  '  MedicalRecord,',
  '  NoticeItem,',
  '  ParentProfile,',
  '  PrintDocumentPayload,',
  '  ReportCard,',
  '  SchoolEvent,',
  '  StaffMember,',
  '  Student,',
  '  SubjectAssignment,',
  '  SubstituteTeacher,',
  '  TimetableSession,',
  '  ToastMessage,',
  '  ToastTone,',
  '} from "./types";',
  '',
  '',
].join("\n");

fs.writeFileSync(FILE, header + body + "\n", "utf8");
console.log("Rewrote src/App.tsx header. Body preserved from line", bodyStart + 1);
console.log("First 40 lines now:");
fs.readFileSync(FILE, "utf8").split("\n").slice(0, 40)
  .forEach((l, i) => console.log(String(i + 1).padStart(3) + ": " + l));
