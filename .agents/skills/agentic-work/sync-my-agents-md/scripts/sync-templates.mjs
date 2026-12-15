#!/usr/bin/env node
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const BACKUP_ROOT = ".sync-agents-backup";

export const MANAGED_FILES = [
  { name: "AGENTS.md", template: "AGENTS.template.md", required: true },
  { name: "CLAUDE.md", template: "CLAUDE.template.md", required: false },
  { name: "CONTRIBUTING.md", template: "CONTRIBUTING.template.md", required: false },
  { name: "DOCUMENTATION.md", template: "DOCUMENTATION.template.md", required: false },
  { name: "ARCHITECTURE.md", template: "ARCHITECTURE.template.md", required: false },
  { name: "VALIDATION.md", template: "VALIDATION.template.md", required: false },
];

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
export const TEMPLATES_DIR = resolve(SCRIPT_DIR, "..", "templates");

function formatTimestamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    "-",
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("");
}

function hasGitignoreEntry(content, entry) {
  const normalized = entry.replace(/\/+$/, "");
  return content.split(/\r?\n/).some((rawLine) => {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) return false;
    return line.replace(/^\//, "").replace(/\/+$/, "") === normalized;
  });
}

export function ensureGitignore(targetDir, entry = `${BACKUP_ROOT}/`) {
  const gitignorePath = join(targetDir, ".gitignore");
  if (existsSync(gitignorePath)) {
    const current = readFileSync(gitignorePath, "utf8");
    if (hasGitignoreEntry(current, entry)) return false;
    const eol = current.includes("\r\n") ? "\r\n" : "\n";
    const needsLeadingNewline = current.length > 0 && !current.endsWith("\n");
    const next = `${current}${needsLeadingNewline ? eol : ""}${entry}${eol}`;
    writeFileSync(gitignorePath, next, "utf8");
    return true;
  }
  writeFileSync(gitignorePath, `${entry}\n`, "utf8");
  return true;
}

function assertValidTarget(targetDir) {
  if (!existsSync(targetDir) || !statSync(targetDir).isDirectory()) {
    throw new Error(`Target directory does not exist: ${targetDir}`);
  }
}

function assertNotSymlink(filePath) {
  if (existsSync(filePath) && lstatSync(filePath).isSymbolicLink()) {
    throw new Error(`Refusing to overwrite or delete symlink: ${filePath}`);
  }
}

function resolveBackupDir(targetDir, timestamp) {
  const root = join(targetDir, BACKUP_ROOT);
  let candidate = join(root, timestamp);
  let suffix = 2;
  while (existsSync(candidate)) {
    candidate = join(root, `${timestamp}-${suffix}`);
    suffix += 1;
  }
  return candidate;
}

export function inspectProject(targetDir) {
  const target = resolve(targetDir);
  assertValidTarget(target);
  const gitignorePath = join(target, ".gitignore");
  const gitignoreHasBackup = existsSync(gitignorePath)
    ? hasGitignoreEntry(readFileSync(gitignorePath, "utf8"), `${BACKUP_ROOT}/`)
    : false;
  const managedFiles = MANAGED_FILES.map((file) => ({
    name: file.name,
    template: file.template,
    required: file.required,
    exists: existsSync(join(target, file.name)),
  }));
  const claudeDetected =
    existsSync(join(target, "CLAUDE.md")) || existsSync(join(target, ".claude"));
  return {
    target,
    backupRoot: BACKUP_ROOT,
    gitignoreHasBackup,
    claudeDetected,
    managedFiles,
  };
}

export function normalizeSelection(selectedNames) {
  const byName = new Map(MANAGED_FILES.map((file) => [file.name, file]));
  const chosen = new Set(["AGENTS.md"]);
  for (const raw of selectedNames) {
    const name = raw.trim();
    if (!name) continue;
    if (!byName.has(name)) {
      throw new Error(
        `Unknown managed file "${name}". Valid files: ${MANAGED_FILES.map((f) => f.name).join(", ")}`,
      );
    }
    chosen.add(name);
  }
  return MANAGED_FILES.filter((file) => chosen.has(file.name));
}

export function applySync({
  targetDir,
  selectedNames,
  deleteUnselected = false,
  templatesDir = TEMPLATES_DIR,
  timestamp = formatTimestamp(),
}) {
  const target = resolve(targetDir);
  assertValidTarget(target);
  const selected = normalizeSelection(selectedNames);
  const selectedSet = new Set(selected.map((file) => file.name));

  for (const file of MANAGED_FILES) {
    assertNotSymlink(join(target, file.name));
  }
  for (const file of selected) {
    const templatePath = join(templatesDir, file.template);
    if (!existsSync(templatePath)) {
      throw new Error(`Missing template file: ${templatePath}`);
    }
  }

  const existingFiles = MANAGED_FILES.filter((file) => existsSync(join(target, file.name)));
  let backupDir = null;
  let gitignoreUpdated = false;
  const backedUp = [];

  if (existingFiles.length > 0) {
    gitignoreUpdated = ensureGitignore(target, `${BACKUP_ROOT}/`);
    const absBackupDir = resolveBackupDir(target, timestamp);
    mkdirSync(absBackupDir, { recursive: true });
    for (const file of existingFiles) {
      copyFileSync(join(target, file.name), join(absBackupDir, file.name));
      backedUp.push(file.name);
    }
    backupDir = join(BACKUP_ROOT, absBackupDir.slice(join(target, BACKUP_ROOT).length + 1));
  }

  const copied = [];
  for (const file of selected) {
    copyFileSync(join(templatesDir, file.template), join(target, file.name));
    copied.push(file.name);
  }

  const deleted = [];
  const unselectedExisting = [];
  for (const file of existingFiles) {
    if (selectedSet.has(file.name)) continue;
    if (deleteUnselected) {
      unlinkSync(join(target, file.name));
      deleted.push(file.name);
    } else {
      unselectedExisting.push(file.name);
    }
  }

  const uninstalled = MANAGED_FILES.filter((file) => !selectedSet.has(file.name)).map(
    (file) => file.name,
  );

  return {
    target,
    backupDir,
    gitignoreUpdated,
    backedUp,
    copied,
    deleted,
    unselectedExisting,
    uninstalled,
  };
}

function parseArgs(argv) {
  const options = {
    targetDir: process.cwd(),
    apply: false,
    deleteUnselected: false,
    selectedNames: [],
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--target") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --target");
      options.targetDir = value;
    } else if (arg === "--apply") {
      options.apply = true;
    } else if (arg === "--delete-unselected") {
      options.deleteUnselected = true;
    } else if (arg === "--select") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --select");
      options.selectedNames.push(...value.split(","));
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return options;
}

function printHelp() {
  console.log(
    [
      "Usage:",
      "  node scripts/sync-templates.mjs --target <dir>",
      "  node scripts/sync-templates.mjs --target <dir> --apply --select AGENTS.md,CONTRIBUTING.md [--delete-unselected]",
      "",
      `Managed files: ${MANAGED_FILES.map((file) => file.name).join(", ")}`,
    ].join("\n"),
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) {
      printHelp();
      process.exit(0);
    }
    const result = options.apply ? applySync(options) : inspectProject(options.targetDir);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
