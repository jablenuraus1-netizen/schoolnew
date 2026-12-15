# Ultimate Autonomous Code Repair Engine (`tools/ultimate-repair.mjs`)

## CLI Commands

```powershell
node tools/ultimate-repair.mjs --scan
node tools/ultimate-repair.mjs --check
node tools/ultimate-repair.mjs --fix [--file src/App.tsx] [--dry-run] [--verbose] [--max-attempts 5]
node tools/ultimate-repair.mjs --verify
node tools/ultimate-repair.mjs --rollback
node tools/ultimate-repair.mjs --report
node tools/ultimate-repair.mjs --all [--file src/App.tsx] [--dry-run] [--verbose] [--max-attempts 5]
```

## Safeguards & Reporting
- Resolves local TypeScript via `createRequire` and loads `tsconfig.json` when available.
- Guards `ts.ScriptKind` and compiler API members before use; reports explicitly if TypeScript is unavailable.
- Saves timestamped backups under `repair-backups/` with SHA-256 hashes before and after edits, writes atomically, and rolls back automatically if TypeScript errors increase.
- Outputs `repair-reports/latest-report.json` and `repair-reports/latest-report.txt`.