import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();
const SCAN_DIRS = ["app", "components", "lib", "scripts", "tests", "e2e"];
const RUNTIME_DIRS = new Set(["app", "components", "lib"]);
const ALLOWED_STATIC_ASSET_FETCHES = new Map<string, ReadonlySet<string>>([
  [
    "lib/gita-loader.web.ts",
    new Set(["/data/gita.json", "/data/word-for-word.json", "/data/sandesh-concerns.json"]),
  ],
  ["lib/sandesh-embedder.web.ts", new Set(["/data/sandesh-embeddings.i8"])],
]);

const FORBIDDEN_NETWORK_GLOBALS = new Set([
  "fetch",
  "XMLHttpRequest",
  "WebSocket",
  "EventSource",
  "sendBeacon",
]);

interface LintIssue {
  file: string;
  line: number;
  column: number;
  message: string;
}

function collectSourceFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function isAllowedSameOriginGitaFetch(rel: string, node: ts.Identifier): boolean {
  const allowedUrls = ALLOWED_STATIC_ASSET_FETCHES.get(rel);
  if (!allowedUrls || node.text !== "fetch") {
    return false;
  }
  const parent = node.parent;
  if (!ts.isCallExpression(parent) || parent.expression !== node) {
    return false;
  }
  if (parent.arguments.length !== 1) {
    return false;
  }
  const firstArg = parent.arguments[0];
  return firstArg !== undefined && ts.isStringLiteral(firstArg) && allowedUrls.has(firstArg.text);
}

function checkFile(filePath: string, issues: LintIssue[]): void {
  const rel = path.relative(ROOT, filePath).split(path.sep).join("/");
  const topDir = rel.split("/")[0] ?? "";
  const isRuntime = RUNTIME_DIRS.has(topDir);
  const content = fs.readFileSync(filePath, "utf8");
  const scriptKind = filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sourceFile = ts.createSourceFile(rel, content, ts.ScriptTarget.Latest, true, scriptKind);

  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const lineText = lines[i] ?? "";
    const suppressMatch = /@ts-(ignore|expect-error|nocheck)/.exec(lineText);
    if (suppressMatch) {
      issues.push({
        file: rel,
        line: i + 1,
        column: suppressMatch.index + 1,
        message: `Forbidden directive "${suppressMatch[0]}"`,
      });
    }
  }

  function report(node: ts.Node, message: string): void {
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
    issues.push({ file: rel, line: line + 1, column: character + 1, message });
  }

  function visit(node: ts.Node): void {
    if (node.kind === ts.SyntaxKind.AnyKeyword) {
      report(node, 'Explicit "any" type is forbidden');
    }

    if (isRuntime && ts.isIdentifier(node) && FORBIDDEN_NETWORK_GLOBALS.has(node.text)) {
      const parent = node.parent;
      const isPropertyName = ts.isPropertyAccessExpression(parent) && parent.name === node;
      const isPropertyAssignmentKey = ts.isPropertyAssignment(parent) && parent.name === node;
      const isPropertySignatureKey = ts.isPropertySignature(parent) && parent.name === node;
      const isImportSpecifier = ts.isImportSpecifier(parent);
      const isTypeReference = ts.isTypeReferenceNode(parent);

      if (
        !isPropertyName &&
        !isPropertyAssignmentKey &&
        !isPropertySignatureKey &&
        !isImportSpecifier &&
        !isTypeReference &&
        !isAllowedSameOriginGitaFetch(rel, node)
      ) {
        report(node, `Runtime network global "${node.text}" is forbidden in app/, components/, and lib/`);
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
}

const files = SCAN_DIRS.flatMap((d) => collectSourceFiles(path.join(ROOT, d))).sort();
const issues: LintIssue[] = [];

for (const file of files) {
  checkFile(file, issues);
}

if (issues.length > 0) {
  console.error(`Lint failed with ${issues.length} issue(s):`);
  for (const issue of issues) {
    console.error(`  ${issue.file}:${issue.line}:${issue.column} - ${issue.message}`);
  }
  process.exit(1);
}

console.log(`AST lint passed: ${files.length} TypeScript file(s) checked, 0 issues.`);
