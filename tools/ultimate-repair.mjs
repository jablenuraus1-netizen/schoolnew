import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const DEFAULT_CONFIG = {
  projectRoot: '.',
  includeExtensions: ['.ts', '.tsx', '.mts', '.cts'],
  excludeFiles: ['.d.ts'],
  ignoreDirectories: [
    'node_modules',
    '.git',
    'dist',
    'build',
    'coverage',
    'repair-backups',
    'repair-reports',
    '.repair-backups',
  ],
  maxAttemptsPerFile: 5,
  backupRoot: 'repair-backups',
  reportDir: 'repair-reports',
  verificationCommands: [
    { name: 'lint', cmd: 'npm.cmd', args: ['run', 'lint'] },
    { name: 'tsc', cmd: 'npx.cmd', args: ['tsc', '--noEmit'] },
    { name: 'build', cmd: 'npm.cmd', args: ['run', 'build'] },
  ],
  safeRepairs: {
    removeEmptyImports: true,
    normalizeMalformedMultilineImports: true,
    consolidateDuplicateImports: true,
    fixTypeOnlyImports: true,
    restoreConfirmedMissingImports: true,
    correctConfirmedImportPaths: true,
    removeUnusedImports: false,
  },
};

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const flags = new Set();
  let targetFile = null;
  let maxAttempts = null;

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token === '--file' && args[i + 1]) {
      targetFile = args[i + 1];
      i += 1;
    } else if (token.startsWith('--file=')) {
      targetFile = token.slice('--file='.length);
    } else if (token === '--max-attempts' && args[i + 1]) {
      const parsed = Number.parseInt(args[i + 1], 10);
      if (Number.isFinite(parsed) && parsed > 0) maxAttempts = parsed;
      i += 1;
    } else if (token.startsWith('--max-attempts=')) {
      const parsed = Number.parseInt(token.slice('--max-attempts='.length), 10);
      if (Number.isFinite(parsed) && parsed > 0) maxAttempts = parsed;
    } else if (token.startsWith('--')) {
      flags.add(token);
    }
  }

  const hasExplicitMode =
    flags.has('--scan') ||
    flags.has('--check') ||
    flags.has('--fix') ||
    flags.has('--verify') ||
    flags.has('--rollback') ||
    flags.has('--report') ||
    flags.has('--all');

  const runAll = flags.has('--all') || !hasExplicitMode;

  return {
    scan: runAll || flags.has('--scan'),
    check: runAll || flags.has('--check'),
    fix: runAll || flags.has('--fix'),
    verify: runAll || flags.has('--verify'),
    rollback: runAll || flags.has('--rollback'),
    report: runAll || flags.has('--report'),
    all: runAll,
    dryRun: flags.has('--dry-run'),
    verbose: flags.has('--verbose'),
    targetFile,
    maxAttempts,
  };
}

function sha256(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

function detectEol(content) {
  return content.includes('\r\n') ? '\r\n' : '\n';
}

function writeAtomic(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function loadConfig(projectRoot) {
  const cfgPath = path.join(projectRoot, 'tools', 'repair-config.json');
  if (!fs.existsSync(cfgPath)) {
    return { ...DEFAULT_CONFIG, safeRepairs: { ...DEFAULT_CONFIG.safeRepairs } };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    return {
      ...DEFAULT_CONFIG,
      ...raw,
      ignoreDirectories: Array.isArray(raw.ignoreDirectories)
        ? raw.ignoreDirectories
        : DEFAULT_CONFIG.ignoreDirectories,
      verificationCommands: Array.isArray(raw.verificationCommands)
        ? raw.verificationCommands
        : DEFAULT_CONFIG.verificationCommands,
      safeRepairs: {
        ...DEFAULT_CONFIG.safeRepairs,
        ...(raw.safeRepairs || {}),
      },
    };
  } catch {
    return { ...DEFAULT_CONFIG, safeRepairs: { ...DEFAULT_CONFIG.safeRepairs } };
  }
}

function loadTypeScriptCompiler(projectRoot) {
  const searchPaths = [
    projectRoot,
    path.join(projectRoot, 'node_modules'),
    path.dirname(import.meta.url.startsWith('file://') ? new URL(import.meta.url).pathname : __dirname),
  ];

  const directCandidates = [
    path.join(projectRoot, 'node_modules', 'typescript', 'lib', 'typescript.js'),
    path.join(projectRoot, 'node_modules', 'typescript'),
  ];

  try {
    const resolved = require.resolve('typescript', { paths: searchPaths });
    directCandidates.unshift(resolved);
  } catch {
    // Fallback to direct candidates
  }

  for (const candidate of directCandidates) {
    try {
      if (!fs.existsSync(candidate)) continue;
      const loaded = require(candidate);
      const api =
        loaded && typeof loaded.createSourceFile === 'function'
          ? loaded
          : loaded && loaded.default && typeof loaded.default.createSourceFile === 'function'
            ? loaded.default
            : null;
      if (api) {
        const sk = api.ScriptKind || {};
        return {
          available: true,
          source: candidate,
          version: api.version || 'unknown',
          ts: api,
          scriptKindTs: typeof sk.TS === 'number' ? sk.TS : 3,
          scriptKindTsx: typeof sk.TSX === 'number' ? sk.TSX : 4,
        };
      }
    } catch {
      // Try next candidate
    }
  }

  return {
    available: false,
    source: null,
    version: null,
    ts: null,
    scriptKindTs: 3,
    scriptKindTsx: 4,
  };
}

function loadTsConfig(tsInfo, projectRoot) {
  if (!tsInfo.available) return { compilerOptions: {}, raw: null, path: null };
  const { ts } = tsInfo;
  const cfgPath = path.join(projectRoot, 'tsconfig.json');
  if (!fs.existsSync(cfgPath) || typeof ts.readConfigFile !== 'function') {
    return { compilerOptions: {}, raw: null, path: cfgPath };
  }
  try {
    const readResult = ts.readConfigFile(cfgPath, (p) => fs.readFileSync(p, 'utf8'));
    if (readResult.error || !readResult.config) {
      return { compilerOptions: {}, raw: readResult.config || null, path: cfgPath };
    }
    const parsed = ts.parseJsonConfigFileContent(readResult.config, ts.sys, projectRoot);
    return {
      compilerOptions: parsed.options || {},
      raw: readResult.config,
      path: cfgPath,
    };
  } catch {
    return { compilerOptions: {}, raw: null, path: cfgPath };
  }
}

function inspectPackageAndGit(projectRoot) {
  let packageJson = null;
  const pkgPath = path.join(projectRoot, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      packageJson = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    } catch {
      packageJson = null;
    }
  }

  let gitStatus = { available: false, clean: null, porcelain: '' };
  try {
    const out = execFileSync('git', ['status', '--porcelain'], {
      cwd: projectRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    gitStatus = {
      available: true,
      clean: out.trim().length === 0,
      porcelain: out.trim(),
    };
  } catch {
    gitStatus = { available: false, clean: null, porcelain: '' };
  }

  return { packageJson, gitStatus };
}

function collectSourceFiles(dir, config, results = []) {
  if (!fs.existsSync(dir)) return results;
  const ignoreSet = new Set(config.ignoreDirectories || []);
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!ignoreSet.has(entry.name)) {
        collectSourceFiles(fullPath, config, results);
      }
    } else if (entry.isFile()) {
      const excluded = (config.excludeFiles || []).some((ext) => entry.name.endsWith(ext));
      const included = (config.includeExtensions || []).some((ext) => entry.name.endsWith(ext));
      if (!excluded && included) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

function offsetToLineCol(content, offset) {
  const safeOffset = Math.max(0, Math.min(offset, content.length));
  let line = 1;
  let col = 1;
  for (let i = 0; i < safeOffset; i += 1) {
    if (content[i] === '\n') {
      line += 1;
      col = 1;
    } else if (content[i] !== '\r') {
      col += 1;
    }
  }
  return { line, column: col };
}

function getLineContext(content, lineNumber, radius = 2) {
  const lines = content.split(/\r?\n/);
  const start = Math.max(1, lineNumber - radius);
  const end = Math.min(lines.length, lineNumber + radius);
  const snippet = [];
  for (let i = start; i <= end; i += 1) {
    const marker = i === lineNumber ? '>' : ' ';
    snippet.push(`${marker} ${String(i).padStart(4, ' ')} | ${lines[i - 1] ?? ''}`);
  }
  return snippet.join('\n');
}

function resolveLocalModule(projectRoot, fromFile, rawSpecifier) {
  const spec = rawSpecifier.replace(/^['"]|['"]$/g, '');
  if (!spec.startsWith('.')) return { kind: 'external', resolvedPath: null, spec };
  const base = path.resolve(path.dirname(fromFile), spec);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.mts`,
    `${base}.cts`,
    `${base}.d.ts`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
    path.join(base, 'index.mts'),
    path.join(base, 'index.cts'),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      return { kind: 'local-found', resolvedPath: cand, spec };
    }
  }
  return { kind: 'local-missing', resolvedPath: null, spec };
}

function collectExportedSymbols(tsInfo, targetFile, visited = new Set()) {
  if (!tsInfo.available || !targetFile || !fs.existsSync(targetFile) || visited.has(targetFile)) {
    return new Set();
  }
  visited.add(targetFile);
  const { ts } = tsInfo;
  const content = fs.readFileSync(targetFile, 'utf8');
  const scriptKind = targetFile.endsWith('.tsx') ? tsInfo.scriptKindTsx : tsInfo.scriptKindTs;
  const sf = ts.createSourceFile(targetFile, content, ts.ScriptTarget.Latest, true, scriptKind);
  const exportsSet = new Set();

  for (const stmt of sf.statements) {
    if (ts.isExportDeclaration(stmt)) {
      if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
        for (const el of stmt.exportClause.elements) {
          exportsSet.add(el.name.text);
        }
      }
      if (stmt.moduleSpecifier) {
        const modInfo = resolveLocalModule(
          path.dirname(targetFile),
          targetFile,
          stmt.moduleSpecifier.getText(sf)
        );
        if (modInfo.resolvedPath) {
          for (const sym of collectExportedSymbols(tsInfo, modInfo.resolvedPath, visited)) {
            exportsSet.add(sym);
          }
        }
      }
    } else if (ts.isExportAssignment(stmt)) {
      exportsSet.add('default');
    } else if (ts.canHaveModifiers && ts.canHaveModifiers(stmt)) {
      const mods = ts.getModifiers(stmt) || [];
      const hasExport = mods.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (hasExport) {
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

function findCandidateModuleBySymbol(projectRoot, config, symbolName) {
  const files = collectSourceFiles(projectRoot, config);
  const matches = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const escaped = symbolName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exportRegex = new RegExp(
      `export\\s+(?:declare\\s+)?(?:async\\s+)?(?:function|const|let|var|class|interface|type|enum)\\s+${escaped}\\b`
    );
    if (exportRegex.test(content)) {
      matches.push(file);
    }
  }
  return matches;
}

function toRelativeImportSpec(fromFile, targetFile) {
  let rel = path.relative(path.dirname(fromFile), targetFile).replace(/\\/g, '/');
  rel = rel.replace(/\.(tsx|ts|mts|cts|d\.ts)$/, '');
  rel = rel.replace(/\/index$/, '');
  if (!rel.startsWith('.')) rel = `./${rel}`;
  return rel;
}

function detectEmptyImportBlocks(content, relFile) {
  const found = [];
  // Normalize CRLF to LF for accurate character offset scanning, preserving match span
  const norm = content.replace(/\r\n/g, '\n');
  const pattern =
    /(?:^|\n)[ \t]*import(?:\s+type)?\s*\{\s*(?:(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/|\s)*)\}\s*from\s+['"][^'"]+['"]\s*;?[ \t]*(?:\n)?/g;
  let match;
  while ((match = pattern.exec(norm)) !== null) {
    const leadingNewline = match[0].startsWith('\n') ? 1 : 0;
    const normStart = match.index + leadingNewline;
    const normEnd = match.index + match[0].length;
    const prefixBefore = norm.slice(0, normStart);
    const lineNum = prefixBefore.split('\n').length;
    const colNum = normStart - prefixBefore.lastIndexOf('\n');

    // Map normalized offsets back to original content offsets
    let origStart = 0;
    let nIdx = 0;
    while (nIdx < normStart && origStart < content.length) {
      if (content[origStart] === '\r' && content[origStart + 1] === '\n' && norm[nIdx] === '\n') {
        origStart += 2;
        nIdx += 1;
      } else {
        origStart += 1;
        nIdx += 1;
      }
    }
    let origEnd = origStart;
    let rIdx = normStart;
    while (rIdx < normEnd && origEnd < content.length) {
      if (content[origEnd] === '\r' && content[origEnd + 1] === '\n' && norm[rIdx] === '\n') {
        origEnd += 2;
        rIdx += 1;
      } else {
        origEnd += 1;
        rIdx += 1;
      }
    }

    found.push({
      id: `${relFile}:${lineNum}:${colNum}:empty-import-block`,
      type: 'empty-import',
      autoFixable: true,
      confidence: 'high',
      start: origStart,
      end: origEnd,
      file: relFile,
      line: lineNum,
      column: colNum,
      code: 'IMPORT_EMPTY_BLOCK',
      message: 'Empty import or import type block with zero specifiers.',
      context: getLineContext(content, lineNum),
      probableRootCause: 'A prior edit emptied named specifiers inside an import block.',
      proposedRepair: 'Remove the empty import block cleanly.',
    });
  }
  return found;
}

function analyzeFile(tsInfo, projectRoot, config, filePath, content) {
  const relFile = path.relative(projectRoot, filePath).replace(/\\/g, '/');
  const scriptKind = filePath.endsWith('.tsx') ? tsInfo.scriptKindTsx : tsInfo.scriptKindTs;

  const issues = [];
  const findings = [];
  const importedBindings = [];
  const referencedIdentifiers = new Set();
  const importMapBySpec = new Map();

  for (const emptyBlk of detectEmptyImportBlocks(content, relFile)) {
    issues.push(emptyBlk);
  }

  if (!tsInfo.available) {
    return {
      file: relFile,
      issues,
      findings,
      importedBindings,
      referencedIdentifiers,
      parseDiagnosticsCount: 0,
    };
  }

  const { ts } = tsInfo;
  const sf = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, scriptKind);

  const parseDiags = Array.isArray(sf.parseDiagnostics) ? sf.parseDiagnostics : [];
  for (const diag of parseDiags) {
    const start = typeof diag.start === 'number' ? diag.start : 0;
    const loc = offsetToLineCol(content, start);
    const msg =
      typeof diag.messageText === 'string'
        ? diag.messageText
        : diag.messageText?.messageText || 'Syntax diagnostic';
    const isJsx = /jsx|tag|element/i.test(msg);
    issues.push({
      id: `${relFile}:${loc.line}:${loc.column}:TS${diag.code}`,
      type: isJsx ? 'broken-jsx' : 'syntax-error',
      autoFixable: false,
      confidence: 'medium',
      start,
      end: start + (typeof diag.length === 'number' ? diag.length : 1),
      file: relFile,
      line: loc.line,
      column: loc.column,
      code: `TS${diag.code}`,
      message: msg,
      context: getLineContext(content, loc.line),
      probableRootCause: isJsx
        ? 'Malformed JSX tag structure or unclosed JSX expression.'
        : 'Incomplete or malformed TypeScript syntax statement.',
      proposedRepair: 'Inspect surrounding syntax before/after this line and complete or remove broken tokens.',
    });
  }

  const topLevelNames = new Map();

  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt)) {
      const start = stmt.getStart(sf);
      const end = stmt.getEnd();
      const rawText = stmt.getText(sf);
      const loc = offsetToLineCol(content, start);
      const specText = stmt.moduleSpecifier ? stmt.moduleSpecifier.getText(sf) : '';
      const specClean = specText.replace(/^['"]|['"]$/g, '');
      const clause = stmt.importClause;
      const isClauseTypeOnly = Boolean(clause && clause.isTypeOnly);
      const namedBindings =
        clause && clause.namedBindings && ts.isNamedImports(clause.namedBindings)
          ? clause.namedBindings
          : null;

      if (!importMapBySpec.has(specClean)) {
        importMapBySpec.set(specClean, []);
      }
      importMapBySpec.get(specClean).push({
        start,
        end,
        rawText,
        specText,
        isClauseTypeOnly,
        defaultName: clause && clause.name ? clause.name.text : null,
        namedBindings,
      });

      const modResolution = resolveLocalModule(projectRoot, filePath, specText);
      const exportedSymbols =
        modResolution.kind === 'local-found'
          ? collectExportedSymbols(tsInfo, modResolution.resolvedPath)
          : null;

      if (modResolution.kind === 'local-missing') {
        const candidates = namedBindings
          ? namedBindings.elements.map((el) => el.name && el.name.text).filter(Boolean)
          : [];
        let suggestedSpec = null;
        if (candidates.length > 0) {
          const foundFiles = findCandidateModuleBySymbol(projectRoot, config, candidates[0]);
          if (foundFiles.length === 1) {
            suggestedSpec = toRelativeImportSpec(filePath, foundFiles[0]);
          }
        }
        issues.push({
          id: `${relFile}:${loc.line}:${loc.column}:unresolved-import`,
          type: 'unresolved-import',
          autoFixable: Boolean(suggestedSpec),
          confidence: suggestedSpec ? 'medium' : 'low',
          start,
          end,
          specText,
          suggestedSpec,
          file: relFile,
          line: loc.line,
          column: loc.column,
          code: 'TS2307',
          message: `Cannot resolve local module ${specText}.`,
          context: getLineContext(content, loc.line),
          probableRootCause: 'Target module was moved, renamed, or deleted.',
          proposedRepair: suggestedSpec
            ? `Update module path to '${suggestedSpec}'.`
            : 'Verify module path or recreate the missing module.',
        });
      }

      if (namedBindings) {
        const elements = namedBindings.elements || [];
        const validElements = elements.filter(
          (el) => el.name && el.name.text && !el.name.text.startsWith('__')
        );

        if (validElements.length === 0) {
          const dupEmpty = issues.some(
            (it) => it.type === 'empty-import' && Math.abs(it.start - start) <= 4
          );
          if (!dupEmpty) {
            issues.push({
              id: `${relFile}:${loc.line}:${loc.column}:empty-named-import`,
              type: 'empty-import',
              autoFixable: true,
              confidence: 'high',
              start,
              end,
              file: relFile,
              line: loc.line,
              column: loc.column,
              code: 'IMPORT_EMPTY_NAMED',
              message: 'Named import declaration has no valid specifiers.',
              context: getLineContext(content, loc.line),
              probableRootCause: 'All imported identifiers were deleted from this import block.',
              proposedRepair: 'Remove the empty import declaration.',
            });
          }
        } else if (
          rawText.includes('\n') &&
          (/,\s*,/.test(rawText) || elements.length !== validElements.length)
        ) {
          issues.push({
            id: `${relFile}:${loc.line}:${loc.column}:malformed-multiline-import`,
            type: 'malformed-multiline-import',
            autoFixable: true,
            confidence: 'high',
            start,
            end,
            specText,
            isTypeOnly: isClauseTypeOnly,
            elements: validElements.map((el) => ({
              name: el.name.text,
              propertyName: el.propertyName ? el.propertyName.text : null,
              isTypeOnly: Boolean(el.isTypeOnly),
            })),
            file: relFile,
            line: loc.line,
            column: loc.column,
            code: 'IMPORT_MALFORMED_MULTILINE',
            message: 'Malformed multiline import list detected.',
            context: getLineContext(content, loc.line),
            probableRootCause: 'Stray commas or removed items left an irregular multiline import.',
            proposedRepair: 'Normalize multiline import formatting while preserving specifiers.',
          });
        }

        for (const el of validElements) {
          const localName = el.name.text;
          const exportedName = el.propertyName ? el.propertyName.text : localName;
          const elTypeOnly = isClauseTypeOnly || Boolean(el.isTypeOnly);

          importedBindings.push({
            localName,
            exportedName,
            isTypeOnly: elTypeOnly,
            specClean,
            specText,
            stmtStart: start,
            stmtEnd: end,
            line: loc.line,
            column: loc.column,
          });

          if (exportedSymbols && exportedSymbols.size > 0 && !exportedSymbols.has(exportedName)) {
            const elLoc = offsetToLineCol(content, el.getStart(sf));
            issues.push({
              id: `${relFile}:${elLoc.line}:${elLoc.column}:missing-export:${exportedName}`,
              type: 'missing-export',
              autoFixable: false,
              confidence: 'low',
              start: el.getStart(sf),
              end: el.getEnd(),
              file: relFile,
              line: elLoc.line,
              column: elLoc.column,
              code: 'TS2305',
              message: `Module ${specText} has no exported member '${exportedName}'.`,
              context: getLineContext(content, elLoc.line),
              probableRootCause: 'Exported symbol was renamed or removed in the target module.',
              proposedRepair: 'Check exports in target module before modifying.',
            });
          }
        }
      } else if (clause && clause.name) {
        importedBindings.push({
          localName: clause.name.text,
          exportedName: 'default',
          isTypeOnly: isClauseTypeOnly,
          specClean,
          specText,
          stmtStart: start,
          stmtEnd: end,
          line: loc.line,
          column: loc.column,
        });
      }
    }

    const declNames = [];
    if (
      ts.isFunctionDeclaration(stmt) ||
      ts.isClassDeclaration(stmt) ||
      ts.isInterfaceDeclaration(stmt) ||
      ts.isTypeAliasDeclaration(stmt) ||
      ts.isEnumDeclaration(stmt)
    ) {
      if (stmt.name) declNames.push({ name: stmt.name.text, node: stmt.name });
    } else if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name)) declNames.push({ name: decl.name.text, node: decl.name });
      }
    }

    for (const d of declNames) {
      if (topLevelNames.has(d.name)) {
        const loc = offsetToLineCol(content, d.node.getStart(sf));
        issues.push({
          id: `${relFile}:${loc.line}:${loc.column}:duplicate-decl:${d.name}`,
          type: 'duplicate-declaration',
          autoFixable: false,
          confidence: 'medium',
          start: d.node.getStart(sf),
          end: d.node.getEnd(),
          file: relFile,
          line: loc.line,
          column: loc.column,
          code: 'TS2300',
          message: `Duplicate top-level declaration '${d.name}'.`,
          context: getLineContext(content, loc.line),
          probableRootCause: 'Symbol declared more than once in the same file scope.',
          proposedRepair: 'Remove or rename the duplicate declaration manually.',
        });
      } else {
        topLevelNames.set(d.name, d.node);
      }
    }
  }

  let hookNestingDepth = 0;
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isImportEqualsDeclaration(node)) {
      return;
    }

    if (ts.isIdentifier(node)) {
      const parent = node.parent;
      const isNonValuePropName =
        parent &&
        ((ts.isPropertyAccessExpression(parent) && parent.name === node && !parent.questionDotToken) ||
          (ts.isPropertyAssignment(parent) && parent.name === node) ||
          (ts.isPropertySignature(parent) && parent.name === node) ||
          (ts.isMethodDeclaration(parent) && parent.name === node));
      if (!isNonValuePropName) {
        referencedIdentifiers.add(node.text);
      }
    }

    const enteredControlOrCallback =
      ts.isIfStatement(node) ||
      ts.isForStatement(node) ||
      ts.isForInStatement(node) ||
      ts.isForOfStatement(node) ||
      ts.isWhileStatement(node) ||
      ts.isDoStatement(node) ||
      ts.isSwitchStatement(node) ||
      ts.isConditionalExpression(node) ||
      ts.isArrowFunction(node) ||
      ts.isFunctionExpression(node);

    if (enteredControlOrCallback) hookNestingDepth += 1;

    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const fnName = node.expression.text;
      if (/^use[A-Z]/.test(fnName) && hookNestingDepth > 0) {
        const loc = offsetToLineCol(content, node.getStart(sf));
        findings.push({
          file: relFile,
          line: loc.line,
          column: loc.column,
          kind: 'react-hook-nesting',
          message: `Hook '${fnName}' called inside a nested block, condition, or callback.`,
        });
      }
    }

    ts.forEachChild(node, visit);

    if (enteredControlOrCallback) hookNestingDepth -= 1;
  }

  visit(sf);

  for (const [specClean, decls] of importMapBySpec.entries()) {
    if (decls.length > 1) {
      const first = decls[0];
      const loc = offsetToLineCol(content, first.start);
      issues.push({
        id: `${relFile}:${loc.line}:${loc.column}:duplicate-import:${specClean}`,
        type: 'duplicate-import',
        autoFixable: true,
        confidence: 'high',
        start: first.start,
        end: first.end,
        specClean,
        file: relFile,
        line: loc.line,
        column: loc.column,
        code: 'IMPORT_DUPLICATE_MODULE',
        message: `Multiple import declarations reference '${specClean}'.`,
        context: getLineContext(content, loc.line),
        probableRootCause: 'Incremental edits added separate import statements for the same module.',
        proposedRepair: `Consolidate imports from '${specClean}' into clean import statement(s).`,
      });
    }
  }

  for (const b of importedBindings) {
    const used = referencedIdentifiers.has(b.localName);
    if (!used) {
      const loc = offsetToLineCol(content, b.stmtStart);
      findings.push({
        file: relFile,
        line: loc.line,
        column: loc.column,
        kind: 'unused-import',
        symbol: b.localName,
        message: `Imported symbol '${b.localName}' from ${b.specText} is not referenced in ${relFile}.`,
      });
    }
  }

  return {
    file: relFile,
    issues,
    findings,
    importedBindings,
    referencedIdentifiers,
    parseDiagnosticsCount: parseDiags.length,
  };
}

function applyTargetedRepairs(tsInfo, projectRoot, config, filePath, content, analysis) {
  const eol = detectEol(content);
  const safe = config.safeRepairs || DEFAULT_CONFIG.safeRepairs;
  let updated = content;
  const applied = [];

  if (safe.removeEmptyImports) {
    const emptyIssues = analysis.issues
      .filter((i) => i.type === 'empty-import' && typeof i.start === 'number' && typeof i.end === 'number')
      .sort((a, b) => b.start - a.start);

    for (const issue of emptyIssues) {
      if (issue.start < 0 || issue.end > updated.length || issue.start >= issue.end) continue;
      const before = updated.slice(0, issue.start);
      let after = updated.slice(issue.end);
      if (after.startsWith('\r\n')) after = after.slice(2);
      else if (after.startsWith('\n')) after = after.slice(1);
      updated = before + after;
      applied.push({
        strategy: 'empty-import-cleanup',
        detail: `Removed empty import block at line ${issue.line}`,
      });
    }
  }

  if (safe.normalizeMalformedMultilineImports && tsInfo.available) {
    const malformed = analysis.issues
      .filter(
        (i) =>
          i.type === 'malformed-multiline-import' &&
          Array.isArray(i.elements) &&
          i.elements.length > 0 &&
          typeof i.start === 'number' &&
          typeof i.end === 'number'
      )
      .sort((a, b) => b.start - a.start);

    for (const issue of malformed) {
      if (issue.start < 0 || issue.end > updated.length || issue.start >= issue.end) continue;
      const prefix = issue.isTypeOnly ? 'import type {' : 'import {';
      const items = issue.elements.map((el) => {
        const typePrefix = !issue.isTypeOnly && el.isTypeOnly ? 'type ' : '';
        const alias = el.propertyName ? `${el.propertyName} as ${el.name}` : el.name;
        return `  ${typePrefix}${alias}`;
      });
      const replacement = `${prefix}\n${items.join(',\n')}\n} from ${issue.specText};`.replace(/\n/g, eol);
      updated = updated.slice(0, issue.start) + replacement + updated.slice(issue.end);
      applied.push({
        strategy: 'malformed-multiline-import-repair',
        detail: `Normalized multiline import from ${issue.specText}`,
      });
    }
  }

  if (safe.correctConfirmedImportPaths) {
    const pathIssues = analysis.issues
      .filter(
        (i) =>
          i.type === 'unresolved-import' &&
          i.autoFixable &&
          i.suggestedSpec &&
          typeof i.start === 'number' &&
          typeof i.end === 'number'
      )
      .sort((a, b) => b.start - a.start);

    for (const issue of pathIssues) {
      if (issue.start < 0 || issue.end > updated.length || issue.start >= issue.end) continue;
      const slice = updated.slice(issue.start, issue.end);
      const quoteChar = issue.specText.startsWith('"') ? '"' : "'";
      const replaced = slice.replace(issue.specText, `${quoteChar}${issue.suggestedSpec}${quoteChar}`);
      if (replaced !== slice) {
        updated = updated.slice(0, issue.start) + replaced + updated.slice(issue.end);
        applied.push({
          strategy: 'import-path-correction',
          detail: `Updated import path ${issue.specText} -> '${issue.suggestedSpec}'`,
        });
      }
    }
  }

  if (safe.restoreConfirmedMissingImports && tsInfo.available && analysis.referencedIdentifiers.size > 0) {
    const { ts } = tsInfo;
    const scriptKind = filePath.endsWith('.tsx') ? tsInfo.scriptKindTsx : tsInfo.scriptKindTs;
    const sf = ts.createSourceFile(filePath, updated, ts.ScriptTarget.Latest, true, scriptKind);
    const currentImported = new Set();

    for (const stmt of sf.statements) {
      if (ts.isImportDeclaration(stmt) && stmt.importClause) {
        if (stmt.importClause.name) currentImported.add(stmt.importClause.name.text);
        if (stmt.importClause.namedBindings && ts.isNamedImports(stmt.importClause.namedBindings)) {
          for (const el of stmt.importClause.namedBindings.elements) {
            if (el.name) currentImported.add(el.name.text);
          }
        }
      }
    }

    const patches = [];
    for (const stmt of sf.statements) {
      if (!ts.isImportDeclaration(stmt) || !stmt.importClause?.namedBindings) continue;
      if (!ts.isNamedImports(stmt.importClause.namedBindings)) continue;
      const specText = stmt.moduleSpecifier.getText(sf);
      const modInfo = resolveLocalModule(projectRoot, filePath, specText);
      if (modInfo.kind !== 'local-found') continue;
      const exported = collectExportedSymbols(tsInfo, modInfo.resolvedPath);
      const toRestore = [];
      for (const expSym of exported) {
        if (
          expSym !== 'default' &&
          !currentImported.has(expSym) &&
          analysis.referencedIdentifiers.has(expSym)
        ) {
          toRestore.push(expSym);
        }
      }
      if (toRestore.length > 0) {
        const rawStmt = stmt.getText(sf);
        const closeBraceIdx = rawStmt.lastIndexOf('}');
        if (closeBraceIdx !== -1) {
          const beforeClose = rawStmt.slice(0, closeBraceIdx).trimEnd();
          const needsComma = !beforeClose.endsWith('{') && !beforeClose.endsWith(',');
          const patchedStmt =
            rawStmt.slice(0, closeBraceIdx) +
            `${needsComma ? ',' : ''}${eol}  ${toRestore.join(`,${eol}  `)}${eol}` +
            rawStmt.slice(closeBraceIdx);
          patches.push({
            start: stmt.getStart(sf),
            end: stmt.getEnd(),
            replacement: patchedStmt,
            detail: `Restored [${toRestore.join(', ')}] from ${specText}`,
          });
        }
      }
    }

    patches.sort((a, b) => b.start - a.start);
    for (const p of patches) {
      updated = updated.slice(0, p.start) + p.replacement + updated.slice(p.end);
      applied.push({
        strategy: 'missing-import-restoration',
        detail: p.detail,
      });
    }
  }

  if (safe.consolidateDuplicateImports && tsInfo.available) {
    const { ts } = tsInfo;
    const scriptKind = filePath.endsWith('.tsx') ? tsInfo.scriptKindTsx : tsInfo.scriptKindTs;
    const sf = ts.createSourceFile(filePath, updated, ts.ScriptTarget.Latest, true, scriptKind);
    const bySpec = new Map();

    for (const stmt of sf.statements) {
      if (!ts.isImportDeclaration(stmt) || !stmt.importClause) continue;
      const specText = stmt.moduleSpecifier.getText(sf);
      const specKey = specText.replace(/^['"]|['"]$/g, '');
      const hasDefault = Boolean(stmt.importClause.name);
      const hasNamespace = Boolean(
        stmt.importClause.namedBindings && ts.isNamespaceImport(stmt.importClause.namedBindings)
      );
      const hasNamed = Boolean(
        stmt.importClause.namedBindings && ts.isNamedImports(stmt.importClause.namedBindings)
      );

      if (!bySpec.has(specKey)) bySpec.set(specKey, []);
      bySpec.get(specKey).push({
        start: stmt.getStart(sf),
        end: stmt.getEnd(),
        specText,
        isTypeOnly: Boolean(stmt.importClause.isTypeOnly),
        defaultName: hasDefault ? stmt.importClause.name.text : null,
        hasNamespace,
        namedElements: hasNamed
          ? stmt.importClause.namedBindings.elements.map((el) => ({
              name: el.name.text,
              propertyName: el.propertyName ? el.propertyName.text : null,
              isTypeOnly: Boolean(el.isTypeOnly),
            }))
          : [],
        canMergeNamedOnly: !hasDefault && !hasNamespace && hasNamed,
      });
    }

    const mergeEdits = [];
    for (const [specKey, group] of bySpec.entries()) {
      if (group.length < 2) continue;
      const mergeable = group.filter((g) => g.canMergeNamedOnly);
      if (mergeable.length < 2) continue;

      const allTypeOnly = mergeable.every((g) => g.isTypeOnly);
      const seen = new Set();
      const mergedItems = [];

      for (const g of mergeable) {
        for (const el of g.namedElements) {
          const itemIsType = !allTypeOnly && (g.isTypeOnly || el.isTypeOnly);
          const alias = el.propertyName ? `${el.propertyName} as ${el.name}` : el.name;
          const key = `${itemIsType ? 'type ' : ''}${alias}`;
          if (!seen.has(key)) {
            seen.add(key);
            mergedItems.push(`  ${itemIsType ? 'type ' : ''}${alias}`);
          }
        }
      }

      if (mergedItems.length > 0) {
        const header = allTypeOnly ? 'import type {' : 'import {';
        const combinedDecl = `${header}\n${mergedItems.join(',\n')}\n} from ${mergeable[0].specText};`.replace(
          /\n/g,
          eol
        );
        const first = mergeable[0];
        mergeEdits.push({
          start: first.start,
          end: first.end,
          replacement: combinedDecl,
          detail: `Consolidated duplicate imports for '${specKey}'`,
        });
        for (let idx = 1; idx < mergeable.length; idx += 1) {
          const extra = mergeable[idx];
          mergeEdits.push({
            start: extra.start,
            end: extra.end,
            replacement: '',
            detail: `Removed redundant duplicate import for '${specKey}'`,
          });
        }
      }
    }

    if (mergeEdits.length > 0) {
      mergeEdits.sort((a, b) => b.start - a.start);
      for (const me of mergeEdits) {
        let after = updated.slice(me.end);
        if (me.replacement === '') {
          if (after.startsWith('\r\n')) after = after.slice(2);
          else if (after.startsWith('\n')) after = after.slice(1);
        }
        updated = updated.slice(0, me.start) + me.replacement + after;
      }
      applied.push({
        strategy: 'duplicate-import-consolidation',
        detail: mergeEdits[0].detail,
      });
    }
  }

  if (safe.fixTypeOnlyImports && tsInfo.available) {
    const { ts } = tsInfo;
    const scriptKind = filePath.endsWith('.tsx') ? tsInfo.scriptKindTsx : tsInfo.scriptKindTs;
    const sf = ts.createSourceFile(filePath, updated, ts.ScriptTarget.Latest, true, scriptKind);
    const typeEdits = [];

    for (const stmt of sf.statements) {
      if (!ts.isImportDeclaration(stmt) || !stmt.importClause) continue;
      if (stmt.importClause.isTypeOnly || stmt.importClause.name) continue;
      const nb = stmt.importClause.namedBindings;
      if (!nb || !ts.isNamedImports(nb) || nb.elements.length === 0) continue;
      if (nb.elements.every((el) => Boolean(el.isTypeOnly))) {
        const specText = stmt.moduleSpecifier.getText(sf);
        const names = nb.elements.map((el) => {
          const alias = el.propertyName ? `${el.propertyName.text} as ${el.name.text}` : el.name.text;
          return `  ${alias}`;
        });
        const replacement = `import type {\n${names.join(',\n')}\n} from ${specText};`.replace(/\n/g, eol);
        typeEdits.push({
          start: stmt.getStart(sf),
          end: stmt.getEnd(),
          replacement,
          detail: `Converted all-type named import from ${specText} to 'import type'`,
        });
      }
    }

    typeEdits.sort((a, b) => b.start - a.start);
    for (const te of typeEdits) {
      updated = updated.slice(0, te.start) + te.replacement + updated.slice(te.end);
      applied.push({
        strategy: 'type-only-import-correction',
        detail: te.detail,
      });
    }
  }

  if (safe.removeUnusedImports && tsInfo.available) {
    const { ts } = tsInfo;
    const scriptKind = filePath.endsWith('.tsx') ? tsInfo.scriptKindTsx : tsInfo.scriptKindTs;
    const sf = ts.createSourceFile(filePath, updated, ts.ScriptTarget.Latest, true, scriptKind);
    const usedNames = new Set();

    function scanUsage(n) {
      if (ts.isImportDeclaration(n) || ts.isImportEqualsDeclaration(n)) return;
      if (ts.isIdentifier(n)) usedNames.add(n.text);
      ts.forEachChild(n, scanUsage);
    }
    scanUsage(sf);

    const unusedEdits = [];
    for (const stmt of sf.statements) {
      if (!ts.isImportDeclaration(stmt) || !stmt.importClause?.namedBindings) continue;
      if (!ts.isNamedImports(stmt.importClause.namedBindings) || stmt.importClause.name) continue;
      const els = stmt.importClause.namedBindings.elements;
      const kept = els.filter((el) => usedNames.has(el.name.text));
      if (kept.length === 0) {
        unusedEdits.push({
          start: stmt.getStart(sf),
          end: stmt.getEnd(),
          replacement: '',
          detail: `Removed unused import statement from ${stmt.moduleSpecifier.getText(sf)}`,
        });
      } else if (kept.length < els.length) {
        const specText = stmt.moduleSpecifier.getText(sf);
        const prefix = stmt.importClause.isTypeOnly ? 'import type {' : 'import {';
        const formatted = kept.map((el) => {
          const t = !stmt.importClause.isTypeOnly && el.isTypeOnly ? 'type ' : '';
          const a = el.propertyName ? `${el.propertyName.text} as ${el.name.text}` : el.name.text;
          return `  ${t}${a}`;
        });
        unusedEdits.push({
          start: stmt.getStart(sf),
          end: stmt.getEnd(),
          replacement: `${prefix}\n${formatted.join(',\n')}\n} from ${specText};`.replace(/\n/g, eol),
          detail: `Removed unused specifiers in import from ${specText}`,
        });
      }
    }

    unusedEdits.sort((a, b) => b.start - a.start);
    for (const ue of unusedEdits) {
      let after = updated.slice(ue.end);
      if (ue.replacement === '') {
        if (after.startsWith('\r\n')) after = after.slice(2);
        else if (after.startsWith('\n')) after = after.slice(1);
      }
      updated = updated.slice(0, ue.start) + ue.replacement + after;
      applied.push({
        strategy: 'unused-import-cleanup',
        detail: ue.detail,
      });
    }
  }

  return {
    changed: updated !== content,
    content: updated,
    applied,
  };
}

function execStep(name, cmd, args, cwd) {
  const startTime = Date.now();
  const isWin = process.platform === 'win32';
  try {
    let execBin = cmd;
    let execArgs = args;
    let useShell = false;

    const localTsc = path.join(cwd, 'node_modules', 'typescript', 'bin', 'tsc');
    if (args && args[0] === 'tsc' && fs.existsSync(localTsc)) {
      execBin = process.execPath;
      execArgs = [localTsc, ...args.slice(1)];
      useShell = false;
    } else if (isWin && /\.(cmd|bat)$/i.test(cmd)) {
      useShell = true;
    }

    const stdout = execFileSync(execBin, execArgs, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 10 * 1024 * 1024,
      shell: useShell,
    });
    return {
      name,
      command: `${cmd} ${args.join(' ')}`,
      exitCode: 0,
      passed: true,
      durationMs: Date.now() - startTime,
      output: stdout || '',
    };
  } catch (err) {
    const status = typeof err.status === 'number' ? err.status : 1;
    const combined = `${err.stdout || ''}${err.stderr || ''}` || String(err.message || err);
    return {
      name,
      command: `${cmd} ${args.join(' ')}`,
      exitCode: status,
      passed: false,
      durationMs: Date.now() - startTime,
      output: combined,
    };
  }
}

function countDiagnostics(output) {
  if (!output) return 0;
  const matches = output.match(/error TS\d+:/g);
  return matches ? matches.length : 0;
}

function runVerificationSuite(config, projectRoot) {
  const results = {};
  for (const step of config.verificationCommands || []) {
    results[step.name] = execStep(step.name, step.cmd, step.args || [], projectRoot);
  }
  return results;
}

function rollbackLatestBackup(projectRoot, config) {
  const backupRoot = path.join(projectRoot, config.backupRoot || 'repair-backups');
  if (!fs.existsSync(backupRoot)) {
    return { restored: false, reason: 'No backup directory found.' };
  }
  const sessions = fs
    .readdirSync(backupRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (sessions.length === 0) {
    return { restored: false, reason: 'No backup sessions found.' };
  }

  const latestSession = path.join(backupRoot, sessions[sessions.length - 1]);
  const restoredFiles = [];

  function walkRestore(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkRestore(full);
      } else if (entry.isFile()) {
        const rel = path.relative(latestSession, full);
        const dest = path.join(projectRoot, rel);
        const content = fs.readFileSync(full, 'utf8');
        writeAtomic(dest, content);
        restoredFiles.push(rel.replace(/\\/g, '/'));
      }
    }
  }

  walkRestore(latestSession);
  return {
    restored: true,
    session: path.relative(projectRoot, latestSession).replace(/\\/g, '/'),
    restoredFiles,
  };
}

function buildTextReport(report) {
  const lines = [
    '============================================================',
    'ULTIMATE AUTONOMOUS CODE REPAIR ENGINE - REPORT',
    '============================================================',
    `Timestamp          : ${report.timestamp}`,
    `Project Root       : ${report.projectRoot}`,
    `TypeScript API     : ${report.typeScript.available ? `v${report.typeScript.version} (${report.typeScript.source})` : 'UNAVAILABLE'}`,
    `Git Working Tree   : ${report.gitStatus.available ? (report.gitStatus.clean ? 'clean' : 'dirty / has changes') : 'unavailable'}`,
    `Files Inspected    : ${report.filesInspected.length}`,
    `Files Repaired     : ${report.filesRepaired.length}`,
    `Errors Before      : ${report.errorsBefore}`,
    `Errors After       : ${report.errorsAfter}`,
    `Backup Session     : ${report.backupSession || 'none'}`,
    `Lint Result        : ${report.verification.lint ? (report.verification.lint.passed ? `PASS (exit ${report.verification.lint.exitCode})` : `FAIL (exit ${report.verification.lint.exitCode})`) : 'NOT RUN'}`,
    `TypeScript Result  : ${report.verification.tsc ? (report.verification.tsc.passed ? `PASS (exit ${report.verification.tsc.exitCode})` : `FAIL (exit ${report.verification.tsc.exitCode})`) : 'NOT RUN'}`,
    `Build Result       : ${report.verification.build ? (report.verification.build.passed ? `PASS (exit ${report.verification.build.exitCode})` : `FAIL (exit ${report.verification.build.exitCode})`) : 'NOT RUN'}`,
    '',
    '--- Repaired Files ---',
  ];

  if (report.filesRepaired.length === 0) {
    lines.push('None');
  } else {
    for (const rf of report.filesRepaired) {
      lines.push(`* ${rf.file} (attempts: ${rf.attempts})`);
      lines.push(`  Before SHA-256 : ${rf.beforeHash}`);
      lines.push(`  After SHA-256  : ${rf.afterHash}`);
      for (const act of rf.actions) {
        lines.push(`  - [${act.strategy}] ${act.detail}`);
      }
    }
  }

  lines.push('', '--- Structured Diagnostics ---');
  if (report.diagnostics.length === 0) {
    lines.push('No issues recorded.');
  } else {
    for (const d of report.diagnostics) {
      lines.push(`[${d.confidence.toUpperCase()}] ${d.file}:${d.line}:${d.column} (${d.code}) - ${d.message}`);
      lines.push(`  Root Cause : ${d.probableRootCause}`);
      lines.push(`  Proposed   : ${d.proposedRepair}`);
    }
  }

  if (report.verification.tsc && !report.verification.tsc.passed && report.verification.tsc.output) {
    lines.push('', '--- TypeScript Compiler Output ---', report.verification.tsc.output.trim());
  }

  return lines.join('\n');
}

function main() {
  const projectRoot = process.cwd();
  const cli = parseCliArgs(process.argv);
  const config = loadConfig(projectRoot);
  const maxAttempts = cli.maxAttempts || config.maxAttemptsPerFile || 5;
  const tsInfo = loadTypeScriptCompiler(projectRoot);
  const tsConfig = loadTsConfig(tsInfo, projectRoot);
  const envInfo = inspectPackageAndGit(projectRoot);

  const reportDir = path.join(projectRoot, config.reportDir || 'repair-reports');
  const jsonReportPath = path.join(reportDir, 'latest-report.json');
  const txtReportPath = path.join(reportDir, 'latest-report.txt');

  if (cli.rollback && !cli.fix && !cli.all) {
    const rb = rollbackLatestBackup(projectRoot, config);
    console.log(JSON.stringify(rb, null, 2));
    process.exitCode = rb.restored ? 0 : 1;
    return;
  }

  const allSourceFiles = collectSourceFiles(projectRoot, config).sort();
  const scopedFiles = cli.targetFile
    ? allSourceFiles.filter((f) => {
        const rel = path.relative(projectRoot, f).replace(/\\/g, '/');
        const normTarget = cli.targetFile.replace(/\\/g, '/').replace(/^\.\//, '');
        return rel === normTarget || path.resolve(projectRoot, f) === path.resolve(projectRoot, normTarget);
      })
    : allSourceFiles;

  const baselineTsc = execStep('tsc-baseline', 'npx.cmd', ['tsc', '--noEmit'], projectRoot);
  const errorsBefore = countDiagnostics(baselineTsc.output);

  const sessionStamp = new Date().toISOString().replace(/[:.]/g, '-');
  const sessionBackupDir = path.join(projectRoot, config.backupRoot || 'repair-backups', sessionStamp);
  const transactions = [];
  const filesRepaired = [];
  const allDiagnostics = [];
  const allHealthFindings = [];
  const attemptMap = new Map();

  for (const filePath of scopedFiles) {
    const relFile = path.relative(projectRoot, filePath).replace(/\\/g, '/');
    let currentContent = fs.readFileSync(filePath, 'utf8');
    const originalContent = currentContent;
    const originalHash = sha256(originalContent);

    let fileAttempts = attemptMap.get(relFile) || 0;
    let fileActions = [];
    let backedUp = false;
    let backupRelPath = null;

    while (cli.fix && fileAttempts < maxAttempts) {
      const analysis = analyzeFile(tsInfo, projectRoot, config, filePath, currentContent);
      const fixableIssues = analysis.issues.filter((i) => i.autoFixable);
      if (fixableIssues.length === 0) break;

      const repairResult = applyTargetedRepairs(
        tsInfo,
        projectRoot,
        config,
        filePath,
        currentContent,
        analysis
      );
      if (!repairResult.changed) break;

      fileAttempts += 1;
      attemptMap.set(relFile, fileAttempts);

      if (!backedUp && !cli.dryRun) {
        const destBackup = path.join(sessionBackupDir, relFile);
        writeAtomic(destBackup, originalContent);
        backupRelPath = path.relative(projectRoot, destBackup).replace(/\\/g, '/');
        backedUp = true;
      }

      const preEditErrors = countDiagnostics(
        execStep('tsc-pre', 'npx.cmd', ['tsc', '--noEmit'], projectRoot).output
      );

      if (!cli.dryRun) {
        writeAtomic(filePath, repairResult.content);
      }

      const postEditErrors = countDiagnostics(
        execStep('tsc-post', 'npx.cmd', ['tsc', '--noEmit'], projectRoot).output
      );

      if (!cli.dryRun && postEditErrors > preEditErrors) {
        writeAtomic(filePath, currentContent);
        transactions.push({
          file: relFile,
          attempt: fileAttempts,
          status: 'rolled-back-regression',
          preEditErrors,
          postEditErrors,
          actions: repairResult.applied,
        });
        break;
      }

      currentContent = repairResult.content;
      fileActions = fileActions.concat(repairResult.applied);
      transactions.push({
        file: relFile,
        attempt: fileAttempts,
        dryRun: cli.dryRun,
        status: 'committed',
        preEditErrors,
        postEditErrors,
        actions: repairResult.applied,
      });
    }

    if (fileActions.length > 0) {
      filesRepaired.push({
        file: relFile,
        attempts: fileAttempts,
        dryRun: cli.dryRun,
        backupFile: backupRelPath,
        beforeHash: originalHash,
        afterHash: sha256(currentContent),
        actions: fileActions,
      });
    }

    const finalAnalysis = analyzeFile(tsInfo, projectRoot, config, filePath, currentContent);
    for (const iss of finalAnalysis.issues) {
      allDiagnostics.push(iss);
    }
    for (const fn of finalAnalysis.findings) {
      allHealthFindings.push(fn);
    }
  }

  let verification = {};
  if (cli.verify || cli.fix || cli.all) {
    verification = runVerificationSuite(config, projectRoot);
  }

  const errorsAfter = verification.tsc
    ? countDiagnostics(verification.tsc.output)
    : countDiagnostics(execStep('tsc-final', 'npx.cmd', ['tsc', '--noEmit'], projectRoot).output);

  const report = {
    timestamp: new Date().toISOString(),
    projectRoot,
    cli,
    typeScript: {
      available: tsInfo.available,
      version: tsInfo.version,
      source: tsInfo.source,
      tsConfigPath: tsConfig.path,
    },
    packageScripts: envInfo.packageJson?.scripts || {},
    gitStatus: envInfo.gitStatus,
    filesInspected: scopedFiles.map((f) => path.relative(projectRoot, f).replace(/\\/g, '/')),
    filesRepaired,
    transactions,
    errorsBefore,
    errorsAfter,
    backupSession: filesRepaired.some((f) => f.backupFile)
      ? path.relative(projectRoot, sessionBackupDir).replace(/\\/g, '/')
      : null,
    diagnostics: allDiagnostics,
    healthFindings: allHealthFindings,
    verification,
  };

  if (cli.report || cli.fix || cli.verify || cli.all) {
    writeAtomic(jsonReportPath, JSON.stringify(report, null, 2));
    writeAtomic(txtReportPath, buildTextReport(report));
  }

  console.log(buildTextReport(report));
  if (cli.verbose) {
    console.log('\n--- Health Findings ---');
    console.log(JSON.stringify(allHealthFindings, null, 2));
  }

  const failedVerification = Object.values(verification).some((v) => v && !v.passed);
  if (failedVerification || errorsAfter > 0) {
    process.exitCode = 1;
  }
}

main();