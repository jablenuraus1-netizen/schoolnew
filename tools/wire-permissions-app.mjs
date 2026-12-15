import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const appPath = path.join(root, 'src', 'App.tsx');
if (!fs.existsSync(appPath)) {
  console.error('src/App.tsx not found');
  process.exit(1);
}

const original = fs.readFileSync(appPath, 'utf8');
const eol = original.includes('\r\n') ? '\r\n' : '\n';

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupFile = path.join(root, '.repair-backups', stamp, 'src', 'App.tsx');
fs.mkdirSync(path.dirname(backupFile), { recursive: true });
fs.writeFileSync(backupFile, original, 'utf8');
console.log(`Backed up src/App.tsx -> ${path.relative(root, backupFile)}`);

let updated = original;

// 1. Add permission imports after the last import statement if not already present
if (!updated.includes('./types/permissions')) {
  const importMatches = [...updated.matchAll(/^import\s+[\s\S]*?from\s+['"][^'"]+['"]\s*;?[ \t]*$/gm)];
  const permissionImportBlock = [
    "import { PermissionGate } from './components/PermissionGate';",
    "import {",
    "  ROLE_LEVEL,",
    "  hasPermission,",
    "  isSchoolRole,",
    "  type SchoolRole,",
    "} from './types/permissions';",
  ].join(eol);

  if (importMatches.length > 0) {
    const lastMatch = importMatches[importMatches.length - 1];
    const insertAt = lastMatch.index + lastMatch[0].length;
    updated =
      updated.slice(0, insertAt) +
      eol +
      permissionImportBlock +
      updated.slice(insertAt);
  } else {
    updated = permissionImportBlock + eol + updated;
  }
}

// 2. Add activeRole state & Admin level gate block if not already wired
if (!updated.includes('activeRole')) {
  const stateSnippet = [
    "  const [activeRole, setActiveRole] = useState<SchoolRole>('admin');",
    "  const activeRoleLevel = ROLE_LEVEL[activeRole];",
    "  const canRunBackups = hasPermission(activeRole, 'manage:system_and_backups');",
    "  const handleRoleChange = (nextValue: string) => {",
    "    if (isSchoolRole(nextValue)) {",
    "      setActiveRole(nextValue);",
    "    }",
    "  };",
  ].join(eol);

  const gateBannerSnippet = [
    "      <div data-role-hierarchy=\"school-levels\" style={{ marginBottom: '0.75rem' }}>",
    "        <label htmlFor=\"school-role-select\">Active Role (Level {activeRoleLevel}): </label>",
    "        <select",
    "          id=\"school-role-select\"",
    "          value={activeRole}",
    "          onChange={(e) => handleRoleChange(e.target.value)}",
    "        >",
    "          <option value=\"admin\">Admin (Level 100)</option>",
    "          <option value=\"principal\">Principal (Level 70)</option>",
    "          <option value=\"teacher\">Teacher (Level 40)</option>",
    "          <option value=\"student\">Student (Level 20)</option>",
    "          <option value=\"parent\">Parent (Level 10)</option>",
    "        </select>",
    "        <PermissionGate role={activeRole} minRole=\"admin\">",
    "          <span data-admin-badge=\"true\"> [Admin Level 100 Active]</span>",
    "        </PermissionGate>",
    "        <PermissionGate role={activeRole} permission=\"manage:system_and_backups\">",
    "          <button type=\"button\" disabled={!canRunBackups}>System Backup Controls</button>",
    "        </PermissionGate>",
    "      </div>",
  ].join(eol);

  // Ensure useState is imported if needed
  if (!/\buseState\b/.test(updated.split('\n').slice(0, 40).join('\n'))) {
    updated = `import { useState } from 'react';${eol}${updated}`;
  }

  // Insert state inside App function body
  const appFnMatch = updated.match(/(export\s+(?:default\s+)?function\s+App\s*\([^)]*\)\s*\{)/);
  if (appFnMatch) {
    const pos = appFnMatch.index + appFnMatch[0].length;
    updated = updated.slice(0, pos) + eol + stateSnippet + updated.slice(pos);
  }

  // Insert role bar right after the first opening JSX tag after `return (`
  const retMatch = updated.match(/return\s*\(\s*\r?\n\s*(<[A-Za-z][^>\n]*>)/);
  if (retMatch) {
    const pos = retMatch.index + retMatch[0].length;
    updated = updated.slice(0, pos) + eol + gateBannerSnippet + updated.slice(pos);
  }
}

fs.writeFileSync(appPath, updated, 'utf8');
console.log('Wired SchoolRole hierarchy (admin: 100) and PermissionGate into src/App.tsx');
