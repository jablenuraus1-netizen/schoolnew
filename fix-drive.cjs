const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("node:child_process");

const ROOT = process.cwd();
const APP  = path.join(ROOT, "src", "App.tsx");

// ───────────── helpers ─────────────
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const findFile = b =>
  walk(path.join(ROOT, "src"))
    .filter(f => path.basename(f).toLowerCase().startsWith(b.toLowerCase()));
const gitExists = (ref, p) => {
  try { execSync(`git cat-file -e ${ref}:${p}`, { stdio: "ignore" }); return true; }
  catch { return false; }
};

// ───────────── 1. Diagnose ─────────────
console.log("── Diagnose ─────────────────────────────────────");
const targets = [
  { name: "GoogleDriveBackupModal", importPath: "./components/GoogleDriveBackupModal", ext: ".tsx" },
  { name: "googleDriveBackup",      importPath: "./lib/googleDriveBackup",              ext: ".ts"  },
];

const resolutions = {}; // name -> { action, newPath?, gitPath?, ref? }

for (const t of targets) {
  const base = path.basename(t.importPath).replace(/\.(tsx?|jsx?)$/, "");
  const hits = findFile(base).filter(f => /\.(tsx?|jsx?)$/.test(f));
  console.log(`\n${t.importPath}`);
  console.log(`  current file exists? ${fs.existsSync(path.join(ROOT, "src", t.importPath + t.ext))}`);
  console.log(`  matches in src/: ${hits.length}`);
  hits.slice(0, 5).forEach(h => console.log(`    • ${path.relative(ROOT, h)}`));

  if (hits.length) {
    const rel = path.relative(path.join(ROOT, "src"), hits[0])
      .replace(/\\/g, "/").replace(/\.(tsx?|jsx?)$/, "");
    resolutions[t.name] = { action: "repoint", newPath: "./" + rel };
    continue;
  }

  const relImport = "src/" + t.importPath.replace(/^\.\//, "") + t.ext;
  if (gitExists("HEAD", relImport)) {
    resolutions[t.name] = { action: "restore-git", gitPath: relImport, ref: "HEAD" };
    continue;
  }
  let restoredFrom = null;
  try {
    const log = execSync(`git log --all --oneline -- ${relImport}`, { encoding: "utf8" })
      .trim().split("\n").filter(Boolean);
    if (log.length) {
      const sha = log[0].split(" ")[0];
      if (gitExists(sha, relImport)) restoredFrom = sha;
    }
  } catch {}
  if (restoredFrom) {
    resolutions[t.name] = { action: "restore-git", gitPath: relImport, ref: restoredFrom };
    continue;
  }

  resolutions[t.name] = { action: "stub" };
}

// ───────────── 2. Apply per-target fixes ─────────────
console.log("\n── Fix ──────────────────────────────────────────");
for (const [name, r] of Object.entries(resolutions)) {
  console.log(`${name} → ${r.action}${r.newPath ? " → " + r.newPath : ""}`);
  if (r.action === "restore-git") {
    const dest = path.join(ROOT, r.gitPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const content = execSync(`git show ${r.ref}:${r.gitPath}`, { encoding: "utf8", maxBuffer: 1e8 });
    fs.writeFileSync(dest, content, "utf8");
    console.log(`  ✓ restored ${r.gitPath} from ${r.ref}`);
  }
  if (r.action === "stub") {
    const t = targets.find(x => x.name === name);
    const dest = path.join(ROOT, "src", t.importPath.replace(/^\.\//, "") + t.ext);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const stub =
      name === "googleDriveBackup"
        ? [
            "// AUTO-GENERATED STUB — replace with real implementation",
            "export const driveConnected = false;",
            "export async function connectDrive(): Promise<boolean> { return false; }",
            "export async function disconnectDrive(): Promise<void> {}",
            "export default {};",
            "",
          ].join("\n")
        : [
            "// AUTO-GENERATED STUB — replace with real implementation",
            "import React from \"react\";",
            "export const GoogleDriveBackupModal: React.FC<any> = () => null;",
            "export default GoogleDriveBackupModal;",
            "",
          ].join("\n");
    fs.writeFileSync(dest, stub, "utf8");
    console.log(`  ✓ stubbed ${path.relative(ROOT, dest)}`);
  }
}

// ───────────── 3. Repoint imports if needed ─────────────
let src = fs.readFileSync(APP, "utf8");
let changed = false;
for (const t of targets) {
  const r = resolutions[t.name];
  if (r.action === "repoint") {
    if (src.includes(t.importPath)) {
      src = src.split(t.importPath).join(r.newPath);
      changed = true;
      console.log(`  ✓ repointed ${t.importPath} → ${r.newPath}`);
    }
  }
}
if (changed) fs.writeFileSync(APP, src, "utf8");

// ───────────── 4. Ensure driveConnected is imported ─────────────
console.log("\n── Ensure driveConnected ────────────────────────");
src = fs.readFileSync(APP, "utf8");

const driveModPath = resolutions.googleDriveBackup?.newPath || "./lib/googleDriveBackup";
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const blockRe = new RegExp(
  `import\\s*\\{([\\s\\S]*?)\\}\\s*from\\s*['"]${esc(driveModPath)}['"];`, "g"
);

let hasDriveConnected = /import\s*\{[^}]*\bdriveConnected\b[^}]*\}\s*from/.test(src);

if (!hasDriveConnected) {
  // Try to add to an existing block from the drive module
  let inserted = false;
  src = src.replace(blockRe, (m, inner) => {
    if (/\bdriveConnected\b/.test(inner)) { hasDriveConnected = true; inserted = true; return m; }
    const c = inner.replace(/\s+$/, "");
    const sep = /,\s*$/.test(c) ? "\n" : ",\n";
    inserted = true;
    return `import {${c}${sep}  driveConnected,\n} from '${driveModPath}';`;
  });
  if (!inserted) {
    // No block — insert standalone import at the very top
    src = `import { driveConnected } from '${driveModPath}';\n` + src;
    console.log(`  ✓ added: import { driveConnected } from '${driveModPath}';`);
  } else {
    console.log("  ✓ added driveConnected to existing drive import block");
  }
} else {
  console.log("  ✓ driveConnected already imported");
}

fs.writeFileSync(APP, src, "utf8");

// ───────────── 5. Verify ─────────────
console.log("\n── Verify (tsc) ─────────────────────────────────");
try {
  execSync("npx tsc --noEmit", { stdio: "inherit", cwd: ROOT });
  console.log("\n✓ TypeScript clean — done.");
  console.log("Next:");
  console.log("  git add src/App.tsx src/lib/ src/components/");
  console.log("  git commit -m \"fix(imports): stub missing google drive modules\"");
} catch {
  console.log("\n✗ Still failing — see output above.");
  process.exit(1);
}
