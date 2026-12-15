#!/usr/bin/env bash
set -euo pipefail

cd /c/Users/Shopnil/Downloads/schoolnew-git

echo "=== 1. Updating UserRole in src/context/AuthContext.tsx ==="
node -e '
const fs = require("fs");
const path = "src/context/AuthContext.tsx";
let content = fs.readFileSync(path, "utf8");

content = content.replace(
  "export type UserRole = \x27admin\x27 | \x27staff\x27 | \x27student\x27 | \x27parent\x27;",
  "export type UserRole = \x27admin\x27 | \x27staff\x27 | \x27teacher\x27 | \x27worker\x27 | \x27student\x27 | \x27parent\x27;"
);

content = content.replace(
  "[\x27admin\x27, \x27staff\x27, \x27student\x27, \x27parent\x27].includes(data.role)",
  "[\x27admin\x27, \x27staff\x27, \x27teacher\x27, \x27worker\x27, \x27student\x27, \x27parent\x27].includes(data.role)"
);

fs.writeFileSync(path, content, "utf8");
'

echo "=== 2. Passing role into AccountMenu in src/components/TopBar.tsx ==="
node -e '
const fs = require("fs");
const path = "src/components/TopBar.tsx";
let content = fs.readFileSync(path, "utf8");

if (!content.includes("userRole")) {
  content = content.replace(
    "userName?: string | null;",
    "userName?: string | null;\n  userRole?: string | null;"
  );
  content = content.replace(
    "userName = null,",
    "userName = null,\n  userRole = null,"
  );
}

content = content.replace(
  "<AccountMenu\n              userEmail={userEmail}\n              userName={userName}",
  "<AccountMenu\n              userEmail={userEmail}\n              userName={userName}\n              role={userRole}"
);

fs.writeFileSync(path, content, "utf8");
'

echo "=== 3. Adding teacher & worker options in StaffPortal.tsx ==="
node -e '
const fs = require("fs");
const path = "src/portals/staff/StaffPortal.tsx";
let content = fs.readFileSync(path, "utf8");

content = content.replace(
  "<option value=\"staff\">Role: Staff</option>",
  "<option value=\"staff\">Role: Staff</option>\n            <option value=\"teacher\">Role: Teacher</option>\n            <option value=\"worker\">Role: Worker</option>"
);

content = content.replace(
  "userName={user?.displayName ?? null}",
  "userName={user?.displayName ?? null}\n        userRole={role}"
);

fs.writeFileSync(path, content, "utf8");
'

echo "=== 4. Checking git diff & TypeScript ==="
git status -s
if [ -d node_modules ]; then
  npm run lint
else
  echo "node_modules not present — run npm install && npm run lint to verify."
fi
