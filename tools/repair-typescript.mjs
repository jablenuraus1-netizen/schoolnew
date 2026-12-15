import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function loadTypeScript(projectRoot) {
  const candidates = [
    path.join(projectRoot, 'node_modules', 'typescript'),
    'typescript',
  ];
  for (const modPath of candidates) {
    try {
      const mod = require(modPath);
      const api = mod && mod.ScriptKind ? mod : mod && mod.default && mod.default.ScriptKind ? mod.default : null;
      if (api) return api;
    } catch {
      // try next
    }
  }
  return null;
}

function parseArgs(argv) {
  const flags = new Set(argv.slice(2));
  const runAll = flags.has('--all') || flags.size === 0;
  return {
    check: runAll || flags.has('--check'),
    fix: runAll || flags.has('--fix'),
    verify: runAll || flags.has('--verify'),
    all: runAll,
  };
}

function collectSourceFiles(dir, ignoreDirs, results = []) {
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!ignoreDirs.has(entry.name)) {
        collectSourceFiles(fullPath, ignoreDirs, results);
      }
    } else if (entry.isFile()) {
      if (/\.(ts|tsx|mts|cts)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

function detectLineEnding(content) {
  return content.includes('\r\n') ? '\r\n' : '\n';
}

function findImportStatementsRegex(content) {
  const blocks = [];
  const importStartRegex = /^[ \t]*import(?:\s+type)?\b/gm;
  let match;
  while ((match = importStartRegex.exec(content)) !== null) {
    const start = match.index;
    const isTypeOnly = /^[ \t]*import\s+type\b/.test(match[0]);
    let i = start;
    let braceDepth = 0;
    let inSingle = false;
    let inDouble = false;
    let inTemplate = false;
    let terminated = false;

    while (i < content.length) {
      const ch = content[i];
      const prev = i > 0 ? content[i - 1] : '';

      if (inSingle) {
        if (ch === "'" && prev !== '\\') inSingle = false;
      } else if (inDouble) {
        if (ch === '"' && prev !== '\\') inDouble = false;
      } else if (inTemplate) {
        if (ch === '`' && prev !== '\\') inTemplate = false;
      } else {
        if (ch === "'") inSingle = true;
        else if (ch === '"') inDouble = true;
        else if (ch === '`') inTemplate = true;
        else if (ch === '{') braceDepth++;
        else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
        else if (ch === ';' && braceDepth === 0) {
          terminated = true;
          i++;
          break;
        }
      }
      i++;
    }

    blocks.push({
      start,
      end: i,
      text: content.slice(start, i),
      isTypeOnly,
      terminated,
      braceDepth,
    });
    importStartRegex.lastIndex = i;
  }
  return blocks;
}

function inspectWithTsAst(ts, filePath, content) {
  const scriptKind = filePath.endsWith('.tsx')
    ? (ts.ScriptKind && ts.ScriptKind.TSX) || 4
    : filePath.endsWith('.mts') || filePath.endsWith('.cts')
      ? ts.ScriptKind.TS
      : ((ts.ScriptKind && ts.ScriptKind.TS) || 3);

  const sf = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, scriptKind);
  const issues = [];
  const importedBindings = [];
  const referencedIdentifiers = new Set();

  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt)) {
      const start = stmt.getStart(sf);
      const end = stmt.getEnd();
      const rawText = stmt.getText(sf);
      const hasClause = Boolean(stmt.importClause);
      const isTypeOnlyClause = Boolean(stmt.importClause?.isTypeOnly);
      const namedBindings = stmt.importClause?.namedBindings;

      if (hasClause && namedBindings && ts.isNamedImports(namedBindings)) {
        const elements = namedBindings.elements;
        const validElements = elements.filter((el) => el.name && el.name.text && !el.name.text.startsWith('__'));
        if (validElements.length === 0) {
          issues.push({
            kind: 'empty-named-import',
            start,
            end,
            text: rawText,
            isTypeOnly: isTypeOnlyClause,
          });
        } else if (rawText.includes('\n')) {
          const hasDoubleComma = /,\s*,/.test(rawText);
          const hasTrailingJunk = /,\s*\}/.test(rawText) === false && elements.length !== validElements.length;
          if (hasDoubleComma || hasTrailingJunk) {
            issues.push({
              kind: 'malformed-multiline-import',
              start,
              end,
              text: rawText,
              isTypeOnly: isTypeOnlyClause,
              elements: validElements.map((el) => ({
                name: el.name.text,
                propertyName: el.propertyName?.text,
                isTypeOnly: el.isTypeOnly,
              })),
              moduleSpecifier: stmt.moduleSpecifier.getText(sf),
            });
          }
        }

        for (const el of validElements) {
          importedBindings.push({
            localName: el.name.text,
            isTypeOnly: isTypeOnlyClause || el.isTypeOnly,
            moduleSpecifier: stmt.moduleSpecifier.getText(sf),
            stmtStart: start,
            stmtEnd: end,
          });
        }
      } else if (hasClause && stmt.importClause?.name) {
        importedBindings.push({
          localName: stmt.importClause.name.text,
          isTypeOnly: isTypeOnlyClause,
          moduleSpecifier: stmt.moduleSpecifier.getText(sf),
          stmtStart: start,
          stmtEnd: end,
        });
      }
    }
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isImportEqualsDeclaration(node)) {
      return;
    }
    if (ts.isIdentifier(node)) {
      const parent = node.parent;
      const isPropertyAccessName =
        parent &&
        ((ts.isPropertyAccessExpression(parent) && parent.name === node && !parent.questionDotToken) ||
          (ts.isPropertyAssignment(parent) && parent.name === node) ||
          (ts.isPropertySignature(parent) && parent.name === node) ||
          (ts.isMethodDeclaration(parent) && parent.name === node));
      if (!isPropertyAccessName) {
        referencedIdentifiers.add(node.text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sf);

  const regexImports = findImportStatementsRegex(content);
  for (const imp of regexImports) {
    if (!imp.terminated || imp.braceDepth !== 0) {
      issues.push({
        kind: 'incomplete-import',
        start: imp.start,
        end: imp.end,
        text: imp.text,
        isTypeOnly: imp.isTypeOnly,
      });
    } else if (/import(?:\s+type)?\s*\{\s*\}\s*from\s+/.test(imp.text)) {
      issues.push({
        kind: 'empty-named-import',
        start: imp.start,
        end: imp.end,
        text: imp.text,
        isTypeOnly: imp.isTypeOnly,
      });
    }
  }

  const unusedImports = importedBindings.filter((b) => !referencedIdentifiers.has(b.localName));

  return {
    issues,
    importedBindings,
    unusedImports,
    referencedIdentifiers,
    parseDiagnostics: sf.parseDiagnostics || [],
  };
}

function inspectWithoutTs(filePath, content) {
  const issues = [];
  const regexImports = findImportStatementsRegex(content);
  for (const imp of regexImports) {
    if (!imp.terminated || imp.braceDepth !== 0) {
      issues.push({
        kind: 'incomplete-import',
        start: imp.start,
        end: imp.end,
        text: imp.text,
        isTypeOnly: imp.isTypeOnly,
      });
    } else {
      const braceMatch = imp.text.match(/\{([\s\S]*?)\}/);
      if (braceMatch) {
        const cleaned = braceMatch[1]
          .split(',')
          .map((part) => part.replace(/\/\/.*$/, '').replace(/\/\*[\s\S]*?\*\//g, '').trim())
          .filter(Boolean);
        if (cleaned.length === 0) {
          issues.push({
            kind: 'empty-named-import',
            start: imp.start,
            end: imp.end,
            text: imp.text,
            isTypeOnly: imp.isTypeOnly,
          });
        }
      }
    }
  }
  return {
    issues,
    importedBindings: [],
    unusedImports: [],
    referencedIdentifiers: new Set(),
    parseDiagnostics: [],
  };
}

function resolveModuleFile(projectRoot, fromFilePath, moduleSpecifierRaw) {
  const spec = moduleSpecifierRaw.replace(/^['"]|['"]$/g, '');
  if (!spec.startsWith('.')) return null;
  const base = path.resolve(path.dirname(fromFilePath), spec);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.d.ts`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

function getExportedSymbols(ts, targetFilePath) {
  if (!ts || !targetFilePath || !fs.existsSync(targetFilePath)) return new Set();
  const src = fs.readFileSync(targetFilePath, 'utf8');
  const sf = ts.createSourceFile(targetFilePath, src, ts.ScriptTarget.Latest, true);
  const exportsSet = new Set();

  for (const stmt of sf.statements) {
    if (ts.isExportDeclaration(stmt)) {
      if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
        for (const el of stmt.exportClause.elements) {
          exportsSet.add(el.name.text);
        }
      }
    } else if (ts.canHaveModifiers(stmt)) {
      const mods = ts.getModifiers(stmt) || [];
      const isExported = mods.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (isExported) {
        if (
          ts.isFunctionDeclaration(stmt) ||
          ts.isClassDeclaration(stmt) ||
          ts.isInterfaceDeclaration(stmt) ||
          ts.isTypeAliasDeclaration(stmt) ||
          ts.isEnumDeclaration(stmt)
        ) {
          if (stmt.name) exportsSet.add(stmt.name.text);
        } else if (ts.isVariableStatement(stmt)) {
          for (const decl of stmt.declarationList.declarations) {
            if (ts.isIdentifier(decl.name)) exportsSet.add(decl.name.text);
          }
        }
      }
    }
  }
  return exportsSet;
}

function applySafeRepairs(ts, projectRoot, filePath, content, analysis) {
  const eol = detectLineEnding(content);
  const lines = content.split(/\r?\n/);
  const repairs = [];

  const fallbackEmptyRegex = /(?:^|\n)[ \t]*import(?:\s+type)?\s*\{\s*(?:(?:\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|\s)*)\}\s*from\s+['"][^'"]+['"]\s*;?[ \t]*(?:\r?\n)?/g;
  let fbMatch;
  while ((fbMatch = fallbackEmptyRegex.exec(content)) !== null) {
    const matchText = fbMatch[0];
    const leadingNewline = matchText.startsWith('\n') ? 1 : 0;
    const start = fbMatch.index + leadingNewline;
    const end = fbMatch.index + matchText.length;
    const alreadyRecorded = analysis.issues.some(
      (i) => i.kind === 'empty-named-import' && Math.abs(i.start - start) <= 4
    );
    if (!alreadyRecorded) {
      analysis.issues.push({
        kind: 'empty-named-import',
        start,
        end,
        text: content.slice(start, end),
        isTypeOnly: /^\s*import\s+type\b/.test(content.slice(start, end)),
      });
    }
  }

  const emptyRanges = analysis.issues
    .filter((i) => i.kind === 'empty-named-import')
    .sort((a, b) => b.start - a.start);

  let updated = content;
  for (const issue of emptyRanges) {
    const before = updated.slice(0, issue.start);
    const after = updated.slice(issue.end);
    const afterTrimmed = after.startsWith('\r\n')
      ? after.slice(2)
      : after.startsWith('\n')
        ? after.slice(1)
        : after;
    updated = before + afterTrimmed;
    repairs.push({
      action: 'remove-empty-import',
      detail: `Removed empty ${issue.isTypeOnly ? 'import type' : 'import'} block`,
    });
  }

  const malformedMultiline = analysis.issues
    .filter((i) => i.kind === 'malformed-multiline-import' && Array.isArray(i.elements) && i.elements.length > 0)
    .sort((a, b) => b.start - a.start);

  for (const issue of malformedMultiline) {
    const prefix = issue.isTypeOnly ? 'import type {' : 'import {';
    const formattedItems = issue.elements.map((el) => {
      const itemPrefix = !issue.isTypeOnly && el.isTypeOnly ? 'type ' : '';
      const alias = el.propertyName ? `${el.propertyName} as ${el.name}` : el.name;
      return `  ${itemPrefix}${alias}`;
    });
    const rebuilt = `${prefix}\n${formattedItems.join(',\n')}\n} from ${issue.moduleSpecifier};`.replace(/\n/g, eol);
    updated = updated.slice(0, issue.start) + rebuilt + updated.slice(issue.end);
    repairs.push({
      action: 'repair-multiline-import',
      detail: `Normalized multiline import from ${issue.moduleSpecifier}`,
    });
  }

  if (ts && analysis.referencedIdentifiers.size > 0) {
    const importedNames = new Set(analysis.importedBindings.map((b) => b.localName));
    const importDecls = findImportStatementsRegex(updated);
    const existingSpecs = new Map();
    for (const imp of importDecls) {
      const m = imp.text.match(/from\s+(['"][^'"]+['"])\s*;?\s*$/);
      if (m) existingSpecs.set(m[1], imp);
    }

    for (const [specLiteral, impBlock] of existingSpecs.entries()) {
      const resolvedTarget = resolveModuleFile(projectRoot, filePath, specLiteral);
      if (!resolvedTarget) continue;
      const exported = getExportedSymbols(ts, resolvedTarget);
      if (exported.size === 0) continue;

      const missingConfirmed = [];
      for (const expName of exported) {
        if (!importedNames.has(expName) && analysis.referencedIdentifiers.has(expName)) {
          missingConfirmed.push(expName);
        }
      }

      if (missingConfirmed.length > 0 && /\{[\s\S]*\}\s*from\s+/.test(impBlock.text)) {
        const braceCloseIdx = impBlock.text.lastIndexOf('}');
        if (braceCloseIdx !== -1) {
          const beforeBrace = impBlock.text.slice(0, braceCloseIdx).trimEnd();
          const needsComma = !beforeBrace.endsWith('{') && !beforeBrace.endsWith(',');
          const insertion = `${needsComma ? ',' : ''}${eol}  ${missingConfirmed.join(`,${eol}  `)}${eol}`;
          const patchedBlock = impBlock.text.slice(0, braceCloseIdx) + insertion + impBlock.text.slice(braceCloseIdx);
          updated = updated.slice(0, impBlock.start) + patchedBlock + updated.slice(impBlock.end);
          repairs.push({
            action: 'restore-confirmed-import',
            detail: `Restored [${missingConfirmed.join(', ')}] from ${specLiteral}`,
          });
        }
      }
    }
  }

  if (eol === '\r\n' && lines.length > 0) {
    updated = updated.replace(/(?<!\r)\n/g, '\r\n');
  }

  return {
    changed: updated !== content,
    content: updated,
    repairs,
  };
}

function runCommand(cmd, args, cwd) {
  const resolvedCmd = process.platform === 'win32' && (cmd === 'npm' || cmd === 'npx') ? `${cmd}.cmd` : cmd;
  try {
    const stdout = execFileSync(resolvedCmd, args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { ok: true, output: stdout };
  } catch (err) {
    const out = `${err.stdout || ''}${err.stderr || ''}` || err.message;
    return { ok: false, output: out };
  }
}

function countTsErrors(output) {
  const matches = output.match(/error TS\d+:/g);
  return matches ? matches.length : 0;
}

function main() {
  const projectRoot = process.cwd();
  const opts = parseArgs(process.argv);
  const ts = loadTypeScript(projectRoot);

  const ignoreDirs = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage']);
  const sourceFiles = collectSourceFiles(projectRoot, ignoreDirs).sort();

  const backupDir = path.join(
    projectRoot,
    '.repair-backups',
    new Date().toISOString().replace(/[:.]/g, '-')
  );
  const backupLocations = [];
  const repairedFiles = [];
  const logEntries = [];
  const attemptCounts = new Map();

  let beforeTscOutput = '';
  let errorsBefore = 0;

  if (opts.check || opts.verify || opts.fix) {
    const tscCheck = runCommand('npx', ['tsc', '--noEmit'], projectRoot);
    beforeTscOutput = tscCheck.output;
    errorsBefore = countTsErrors(beforeTscOutput);
  }

  for (const filePath of sourceFiles) {
    const relPath = path.relative(projectRoot, filePath);
    const currentAttempts = attemptCounts.get(relPath) || 0;
    const content = fs.readFileSync(filePath, 'utf8');
    const analysis = ts
      ? inspectWithTsAst(ts, filePath, content)
      : inspectWithoutTs(filePath, content);

    if (analysis.issues.length > 0 || analysis.unusedImports.length > 0) {
      logEntries.push({
        file: relPath,
        issuesFound: analysis.issues.map((i) => i.kind),
        unusedImportCount: analysis.unusedImports.length,
      });
    }

    if (opts.fix && analysis.issues.length > 0 && currentAttempts < 5) {
      attemptCounts.set(relPath, currentAttempts + 1);
      fs.mkdirSync(backupDir, { recursive: true });
      const backupFile = path.join(backupDir, relPath);
      fs.mkdirSync(path.dirname(backupFile), { recursive: true });
      fs.writeFileSync(backupFile, content, 'utf8');
      backupLocations.push(path.relative(projectRoot, backupFile));

      const result = applySafeRepairs(ts, projectRoot, filePath, content, analysis);
      if (result.changed) {
        fs.writeFileSync(filePath, result.content, 'utf8');
        repairedFiles.push({
          file: relPath,
          repairs: result.repairs,
        });
      }
    }
  }

  let lintResult = { ran: false, passed: null, output: '' };
  let tscResult = { ran: false, passed: null, errors: null, output: '' };
  let buildResult = { ran: false, passed: null, output: '' };

  if (opts.verify || opts.fix) {
    const lintRun = runCommand('npm', ['run', 'lint'], projectRoot);
    lintResult = { ran: true, passed: lintRun.ok, output: lintRun.output.trim() };

    const tscRun = runCommand('npx', ['tsc', '--noEmit'], projectRoot);
    tscResult = {
      ran: true,
      passed: tscRun.ok,
      errors: countTsErrors(tscRun.output),
      output: tscRun.output.trim(),
    };

    if (tscRun.ok) {
      const buildRun = runCommand('npm', ['run', 'build'], projectRoot);
      buildResult = { ran: true, passed: buildRun.ok, output: buildRun.output.trim() };
    }
  }

  const reportDir = path.join(projectRoot, '.repair-backups');
  fs.mkdirSync(reportDir, { recursive: true });
  const logFile = path.join(
    reportDir,
    `repair-log-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
  );

  const report = {
    timestamp: new Date().toISOString(),
    projectRoot,
    typeScriptApiAvailable: Boolean(ts),
    filesInspectedCount: sourceFiles.length,
    filesRepaired: repairedFiles,
    errorsBefore,
    errorsAfter: tscResult.errors !== null ? tscResult.errors : errorsBefore,
    backupDir: backupLocations.length > 0 ? path.relative(projectRoot, backupDir) : null,
    backupLocations,
    lintResult,
    tscResult,
    buildResult,
    inspectedFindings: logEntries,
  };

  fs.writeFileSync(logFile, JSON.stringify(report, null, 2), 'utf8');

  console.log('=== TypeScript Repair Report ===');
  console.log(`Files inspected : ${report.filesInspectedCount}`);
  console.log(`Files repaired  : ${repairedFiles.length}`);
  for (const rf of repairedFiles) {
    console.log(`  - ${rf.file}: ${rf.repairs.map((r) => r.detail).join('; ')}`);
  }
  console.log(`Errors before   : ${report.errorsBefore}`);
  console.log(`Errors after    : ${report.errorsAfter}`);
  console.log(`Backup location : ${report.backupDir || 'none'}`);
  console.log(`Repair log      : ${path.relative(projectRoot, logFile)}`);
  if (lintResult.ran) console.log(`Lint result     : ${lintResult.passed ? 'PASS' : 'FAIL'}`);
  if (tscResult.ran) console.log(`TypeScript check: ${tscResult.passed ? 'PASS' : `FAIL (${tscResult.errors} errors)`}`);
  if (buildResult.ran) console.log(`Build result    : ${buildResult.passed ? 'PASS' : 'FAIL'}`);

  if (tscResult.ran && !tscResult.passed) {
    console.error('\nRemaining TypeScript errors:\n' + tscResult.output);
    process.exitCode = 1;
  } else if (lintResult.ran && !lintResult.passed) {
    console.error('\nLint output:\n' + lintResult.output);
    process.exitCode = 1;
  } else if (buildResult.ran && !buildResult.passed) {
    console.error('\nBuild output:\n' + buildResult.output);
    process.exitCode = 1;
  }
}

main();