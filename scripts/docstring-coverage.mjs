#!/usr/bin/env bun
/** Lightweight JSDoc coverage checker for exported TypeScript symbols. */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const configPath = join(root, "docstring-coverage.config.json");
const config = existsSync(configPath)
  ? JSON.parse(readFileSync(configPath, "utf8"))
  : {
      include: ["lib/**/*.ts", "components/**/*.tsx", "app/**/*.tsx"],
      exclude: ["**/*.test.ts", "**/*.test.tsx", "**/*.d.ts"],
      threshold: 100,
    };

const EXPORT_DECL_RE =
  /^export\s+(?:declare\s+)?(?:default\s+)?(?:abstract\s+)?(?:async\s+)?(function\*?|class|interface|type|enum|const|let|var)\b/;

if (process.env.NODE_ENV !== "test") {
  runCli();
}

function runCli() {
  const files = collectFiles(root, config);
  const rows = [];

  for (const relPath of files) {
    const sourceText = readFileSync(join(root, relPath), "utf8");
    scanSource(relPath, sourceText, config.excludeNames ?? [], rows);
  }

  const covered = rows.filter((row) => row.hasDoc).length;
  const total = rows.length;
  const coverage = total === 0 ? 100 : (covered / total) * 100;
  const threshold = Number(config.threshold ?? 100);
  const uncovered = rows.filter((row) => !row.hasDoc);

  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ total, covered, coverage, uncovered }, null, 2));
  } else {
    console.log(`Docstring coverage: ${coverage.toFixed(1)}% (${covered}/${total})`);
    for (const row of uncovered) {
      console.log(`- ${row.file}:${row.line} ${row.name}`);
    }
  }

  if (coverage < threshold) {
    process.exitCode = 1;
  }
}

function collectFiles(baseDir, cfg) {
  const includeGlobs = (cfg.include ?? ["**/*.ts", "**/*.tsx"]).map((p) => new Bun.Glob(p));
  const excludeGlobs = (cfg.exclude ?? []).map((p) => new Bun.Glob(p));
  const matched = new Set();

  for (const glob of includeGlobs) {
    for (const rel of glob.scanSync({ cwd: baseDir, onlyFiles: true })) {
      if (isIncludedPath(rel, excludeGlobs)) matched.add(rel);
    }
  }

  return Array.from(matched).sort();
}

function isIncludedPath(rel, excludeGlobs) {
  if (rel.startsWith("node_modules/") || rel.startsWith(".next/")) return false;
  return !excludeGlobs.some((ex) => ex.match(rel));
}

function scanSource(relPath, text, excludeNames, rows) {
  const state = { i: 0, line: 1, depth: 0, pendingJsDoc: false, lineStart: true };
  while (state.i < text.length) {
    stepScanner(state, relPath, text, excludeNames, rows);
  }
}

function stepScanner(state, relPath, text, excludeNames, rows) {
  const ch = text[state.i];
  if (consumeWhitespace(state, ch)) return;
  if (consumeComment(state, text, ch)) return;
  if (consumeString(state, text, ch)) return;
  if (consumeExport(state, relPath, text, excludeNames, rows)) return;
  updateDepth(state, ch);
  state.pendingJsDoc = false;
  state.lineStart = false;
  state.i += 1;
}

function consumeWhitespace(state, ch) {
  if (ch === "\n") {
    state.line += 1;
    state.lineStart = true;
    state.i += 1;
    return true;
  }
  if (ch === " " || ch === "\t" || ch === "\r") {
    state.i += 1;
    return true;
  }
  return false;
}

function consumeComment(state, text, ch) {
  if (ch !== "/") return false;
  const next = text[state.i + 1];
  if (next === "/") {
    state.i = skipLineComment(text, state.i + 2);
    return true;
  }
  if (next !== "*") return false;
  const isJsDoc = text[state.i + 2] === "*" && text[state.i + 3] !== "/";
  const end = skipBlockComment(text, state.i + 2);
  state.line += countNewlines(text, state.i, end);
  if (state.depth === 0 && isJsDoc) state.pendingJsDoc = true;
  state.i = end;
  return true;
}

function consumeString(state, text, ch) {
  if (ch !== "'" && ch !== '"' && ch !== "`") return false;
  const end = skipString(text, state.i, ch);
  state.line += countNewlines(text, state.i, end);
  state.pendingJsDoc = false;
  state.lineStart = false;
  state.i = end;
  return true;
}

function consumeExport(state, relPath, text, excludeNames, rows) {
  if (state.depth !== 0 || !state.lineStart) return false;
  if (!text.startsWith("export", state.i)) return false;
  const slice = text.slice(state.i);
  const match = EXPORT_DECL_RE.exec(slice);
  if (!match) return false;
  const name = extractExportName(slice, match);
  if (!isExcludedName(name, excludeNames)) {
    rows.push({ file: relPath, line: state.line, name, hasDoc: state.pendingJsDoc });
  }
  state.pendingJsDoc = false;
  state.lineStart = false;
  state.i += match[0].length;
  return true;
}

function updateDepth(state, ch) {
  if (ch === "{") state.depth += 1;
  else if (ch === "}" && state.depth > 0) state.depth -= 1;
}

function skipLineComment(text, idx) {
  const nl = text.indexOf("\n", idx);
  return nl === -1 ? text.length : nl;
}

function skipBlockComment(text, idx) {
  const end = text.indexOf("*/", idx);
  return end === -1 ? text.length : end + 2;
}

function skipString(text, start, quote) {
  let i = start + 1;
  while (i < text.length) {
    if (text[i] === "\\") {
      i += 2;
      continue;
    }
    if (text[i] === quote) return i + 1;
    i += 1;
  }
  return text.length;
}

function countNewlines(text, start, end) {
  let count = 0;
  for (let i = start; i < end; i += 1) {
    if (text[i] === "\n") count += 1;
  }
  return count;
}

function extractExportName(slice, match) {
  const rest = slice.slice(match[0].length).trimStart();
  const ident = /^([A-Za-z_$][A-Za-z0-9_$]*)/.exec(rest);
  return ident ? ident[1] : "default";
}

function isExcludedName(name, excludeNames) {
  return excludeNames.some((pattern) => matchesPattern(name, pattern));
}

function matchesPattern(value, pattern) {
  if (pattern === value) return true;
  if (!pattern.includes("*")) return false;
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*");
  return new RegExp(`^${escaped}$`).test(value);
}
