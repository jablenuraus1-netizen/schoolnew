import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(root, '.repair-backups', stamp);

function run(cmd, args) {
  console.log("\n> " + cmd + " " + args.join(" "));
  const isWin = process.platform === "win32";
  const binName = args[0] === "tsc" ? "tsc" : cmd;
  const localBin = path.join(root, "node_modules", ".bin", isWin ? binName + ".cmd" : binName);
  const targetCmd = fs.existsSync(localBin)
    ? localBin
    : (isWin && (cmd === "npm" || cmd === "npx") ? cmd + ".cmd" : cmd);
  const targetArgs = fs.existsSync(localBin) && cmd === "npx" ? args.slice(1) : args;
  execFileSync(targetCmd, targetArgs, { cwd: root, stdio: "inherit", shell: isWin });
}

// 1. Inspect and repair nested `import type` inside `./lib/campusBackup` import in src/App.tsx
const appPath = path.join(root, 'src', 'App.tsx');
const appSrc = fs.readFileSync(appPath, 'utf8');
const lines = appSrc.split(/\r?\n/);

const nestedIdx = lines.findIndex(
  (line, idx) =>
    /^\s*import\s+type\s*\{/.test(line) &&
    lines[idx + 1] &&
    /CampusBackupCollections/.test(lines[idx + 1]) &&
    lines[idx + 2] &&
    /from\s+['"]\.\/lib\/campusBackup['"]/.test(lines[idx + 2])
);

if (nestedIdx !== -1) {
  const backupAppPath = path.join(backupDir, 'src', 'App.tsx');
  fs.mkdirSync(path.dirname(backupAppPath), { recursive: true });
  fs.writeFileSync(backupAppPath, appSrc, 'utf8');
  console.log(`Backed up src/App.tsx to ${path.relative(root, backupAppPath)}`);

  const afterImportBody = lines.slice(nestedIdx + 3).join('\n');
  const usesCampusBackupCollections = /\bCampusBackupCollections\b/.test(afterImportBody);

  const nextLines = [...lines];
  if (usesCampusBackupCollections) {
    nextLines[nestedIdx] = '  type CampusBackupCollections,';
    nextLines.splice(nestedIdx + 1, 1);
  } else {
    nextLines.splice(nestedIdx, 2);
  }

  const eol = appSrc.includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(appPath, nextLines.join(eol), 'utf8');
  console.log(
    `Repaired src/App.tsx campusBackup import (kept CampusBackupCollections: ${usesCampusBackupCollections})`
  );
} else {
  console.log('No nested campusBackup import type block found at expected lines; checking current lines 92-100:');
  console.log(lines.slice(91, 100).map((l, i) => `${i + 92}: ${l}`).join('\n'));
}

// 2. Write role level & permission definitions
const permissionsTs = `export type SchoolRole = 'parent' | 'student' | 'teacher' | 'principal' | 'admin';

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
`;

const gateTsx = `import type { ReactNode } from 'react';
import {
  type PermissionAction,
  type SchoolRole,
  hasMinLevel,
  hasPermission,
} from '../types/permissions';

interface PermissionGateProps {
  role: SchoolRole;
  minRole?: SchoolRole;
  permission?: PermissionAction;
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({
  role,
  minRole,
  permission,
  fallback = null,
  children,
}: PermissionGateProps) {
  const levelOk = minRole ? hasMinLevel(role, minRole) : true;
  const permOk = permission ? hasPermission(role, permission) : true;

  if (!levelOk || !permOk) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
`;

fs.writeFileSync(path.join(root, 'src', 'types', 'permissions.ts'), permissionsTs, 'utf8');
fs.writeFileSync(path.join(root, 'src', 'components', 'PermissionGate.tsx'), gateTsx, 'utf8');
console.log('Wrote src/types/permissions.ts and src/components/PermissionGate.tsx');

// 3. Verify TypeScript, ESLint, and production build
run('npx', ['tsc', '--noEmit']);
run('npm', ['run', 'lint']);
run('npm', ['run', 'build']);
