import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  BACKUP_ROOT,
  MANAGED_FILES,
  applySync,
  ensureGitignore,
  inspectProject,
} from "./sync-templates.mjs";

function makeTempProject(t) {
  const dir = mkdtempSync(join(tmpdir(), "sync-my-agents-md-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("inspectProject reports existing files, gitignore status, and Claude detection", (t) => {
  const dir = makeTempProject(t);
  writeFileSync(join(dir, "AGENTS.md"), "# Old agents\n");
  mkdirSync(join(dir, ".claude"));

  const report = inspectProject(dir);
  assert.equal(report.backupRoot, BACKUP_ROOT);
  assert.equal(report.gitignoreHasBackup, false);
  assert.equal(report.claudeDetected, true);
  assert.equal(report.managedFiles.length, MANAGED_FILES.length);
  assert.equal(report.managedFiles.find((f) => f.name === "AGENTS.md").exists, true);
  assert.equal(report.managedFiles.find((f) => f.name === "CONTRIBUTING.md").exists, false);
});

test("ensureGitignore adds backup folder once without duplicating existing entries", (t) => {
  const dir = makeTempProject(t);
  writeFileSync(join(dir, ".gitignore"), "node_modules/\n");

  assert.equal(ensureGitignore(dir), true);
  assert.equal(
    readFileSync(join(dir, ".gitignore"), "utf8"),
    "node_modules/\n.sync-agents-backup/\n",
  );
  assert.equal(ensureGitignore(dir), false);
});

test("applySync backs up existing files into timestamped folder, copies selected templates, and deletes unselected when confirmed", (t) => {
  const dir = makeTempProject(t);
  writeFileSync(join(dir, "AGENTS.md"), "# Custom agents\n");
  writeFileSync(join(dir, "ARCHITECTURE.md"), "# Old architecture\n");

  const result = applySync({
    targetDir: dir,
    selectedNames: ["AGENTS.md", "CONTRIBUTING.md"],
    deleteUnselected: true,
    timestamp: "20261215-170000",
  });

  assert.equal(result.gitignoreUpdated, true);
  assert.equal(result.backupDir, join(BACKUP_ROOT, "20261215-170000"));
  assert.deepEqual(result.backedUp, ["AGENTS.md", "ARCHITECTURE.md"]);
  assert.deepEqual(result.copied, ["AGENTS.md", "CONTRIBUTING.md"]);
  assert.deepEqual(result.deleted, ["ARCHITECTURE.md"]);
  assert.deepEqual(result.uninstalled, [
    "CLAUDE.md",
    "DOCUMENTATION.md",
    "ARCHITECTURE.md",
    "VALIDATION.md",
  ]);

  assert.equal(
    readFileSync(join(dir, BACKUP_ROOT, "20261215-170000", "AGENTS.md"), "utf8"),
    "# Custom agents\n",
  );
  assert.equal(
    readFileSync(join(dir, BACKUP_ROOT, "20261215-170000", "ARCHITECTURE.md"), "utf8"),
    "# Old architecture\n",
  );
  assert.equal(existsSync(join(dir, "ARCHITECTURE.md")), false);
  assert.equal(existsSync(join(dir, "CONTRIBUTING.md")), true);
});

test("applySync avoids overwriting an existing timestamped backup directory", (t) => {
  const dir = makeTempProject(t);
  writeFileSync(join(dir, "AGENTS.md"), "# First\n");

  const first = applySync({
    targetDir: dir,
    selectedNames: ["AGENTS.md"],
    timestamp: "20261215-170000",
  });
  const second = applySync({
    targetDir: dir,
    selectedNames: ["AGENTS.md"],
    timestamp: "20261215-170000",
  });

  assert.equal(first.backupDir, join(BACKUP_ROOT, "20261215-170000"));
  assert.equal(second.backupDir, join(BACKUP_ROOT, "20261215-170000-2"));
  assert.equal(
    readFileSync(join(dir, BACKUP_ROOT, "20261215-170000", "AGENTS.md"), "utf8"),
    "# First\n",
  );
});

test("applySync rejects unknown managed filenames and symlink targets", (t) => {
  const dir = makeTempProject(t);
  assert.throws(
    () => applySync({ targetDir: dir, selectedNames: ["UNKNOWN.md"] }),
    /Unknown managed file/,
  );

  writeFileSync(join(dir, "outside.md"), "secret");
  symlinkSync(join(dir, "outside.md"), join(dir, "AGENTS.md"));
  assert.throws(() => applySync({ targetDir: dir, selectedNames: ["AGENTS.md"] }), /symlink/);
});
