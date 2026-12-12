import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync, watch } from "node:fs";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  buildInvocation,
  decodeResponse,
  runSmoke,
  smokePrompt,
  verifyAnswer,
} from "./harness-smoke.mjs";

const answer = { marker: "background-agents-smoke", sum: 42 };
const text = JSON.stringify(answer);

for (const harness of ["pi", "claude-code", "opencode-v1", "opencode-v2"]) {
  test(`${harness} accepts an explicit pinned command array without a shell`, () => {
    const model = "provider/model; not-a-shell-command";
    const invocation = buildInvocation({
      harness,
      model,
      argv: ["npx", "-y", "example-package@1.2.3", "--model", "{model}", "{prompt}"],
      responseFormat: "text",
    });
    assert.deepEqual(invocation.argv.slice(0, 5), [
      "npx",
      "-y",
      "example-package@1.2.3",
      "--model",
      model,
    ]);
    assert.equal(invocation.argv.at(-1), smokePrompt);
    assert.equal(invocation.responseFormat, "text");
  });
}

test("installed Pi and Claude defaults disable tools and session persistence", () => {
  const pi = buildInvocation({ harness: "pi", model: "openrouter/configured-model" });
  assert.ok(pi.argv.includes("--no-tools"));
  assert.ok(pi.argv.includes("--no-extensions"));
  assert.ok(pi.argv.includes("--no-mcp"));
  assert.ok(pi.argv.includes("--no-context-files"));
  assert.ok(pi.argv.includes("--no-session"));
  const claude = buildInvocation({ harness: "claude-code", model: "configured-model" });
  assert.ok(claude.argv.includes("--bare"));
  assert.ok(claude.argv.includes("--no-session-persistence"));
  assert.equal(claude.argv[claude.argv.indexOf("--tools") + 1], "");
  assert.ok(claude.argv.includes("--strict-mcp-config"));
});

test("OpenCode requires its version-specific command instead of assuming V1 and V2 match", () => {
  for (const harness of ["opencode-v1", "opencode-v2"])
    assert.throws(() => buildInvocation({ harness, model: "provider/model" }), /explicit.*argv/);
});

test("configuration requires a model and standalone prompt/model placeholders", () => {
  assert.throws(() => buildInvocation({ harness: "pi" }), /model/);
  assert.throws(() => buildInvocation({ harness: "unknown", model: "model" }), /harness/);
  for (const argv of [
    null,
    false,
    0,
    [],
    ["pi", "{prompt}"],
    ["pi", "--model={model}", "{prompt}"],
    ["{model}", "{prompt}"],
    ["pi\0", "{model}", "{prompt}"],
  ])
    assert.throws(() =>
      buildInvocation({ harness: "pi", model: "model", argv, responseFormat: "text" }),
    );
  assert.throws(
    () => buildInvocation({ harness: "pi", model: "model", argv: ["pi", "{model}", "{prompt}"] }),
    /response.format/,
  );
  assert.throws(
    () => buildInvocation({ harness: "pi", model: "model", responseFormat: "unknown" }),
    /response.format/,
  );
});

test("response parsers use final text rather than success exit codes or model claims", () => {
  assert.equal(decodeResponse(text, "text"), text);
  assert.equal(
    decodeResponse(
      JSON.stringify({ type: "result", is_error: false, result: text }),
      "claude-json",
    ),
    text,
  );
  const events = [
    { type: "step_start" },
    { type: "text", part: { type: "text", text } },
    { type: "step_finish" },
  ];
  assert.equal(
    decodeResponse(events.map(JSON.stringify).join("\n") + "\n", "opencode-jsonl"),
    text,
  );
  for (const body of ["not-json", JSON.stringify({ type: "result", is_error: true, result: text })])
    assert.throws(() => decodeResponse(body, "claude-json"));
  assert.throws(
    () =>
      decodeResponse(JSON.stringify({ type: "error", error: "private error" }), "opencode-jsonl"),
    /reported an error/,
  );
  assert.throws(
    () => decodeResponse(JSON.stringify({ type: "step_finish" }), "opencode-jsonl"),
    /final text/,
  );
  assert.throws(() => decodeResponse("not-json\n", "opencode-jsonl"), /event stream/);
});

test("the answer must contain the correct computation and exact response contract", () => {
  assert.deepEqual(verifyAnswer(text), answer);
  for (const body of [
    "42",
    "```json\n" + text + "\n```",
    JSON.stringify({ ...answer, sum: 41 }),
    JSON.stringify({ ...answer, extra: true }),
    JSON.stringify({ ...answer, marker: "wrong" }),
  ])
    assert.throws(() => verifyAnswer(body));
});

function fixture(code, responseFormat = "text") {
  return {
    harness: "pi",
    model: "offline-fixture-not-a-model",
    argv: [process.execPath, "-e", code, "{model}", "{prompt}"],
    responseFormat,
    timeoutMs: 2000,
  };
}

test("offline subprocess fixture checks the runner without calling any harness or model", async () => {
  const result = await runSmoke(fixture(`process.stdout.write(${JSON.stringify(text)})`));
  assert.deepEqual(result, {
    status: "passed",
    harness: "pi",
    check: "structured-output",
    sum: 42,
  });
});

test("process failure never publishes provider stdout or stderr", async () => {
  await assert.rejects(
    runSmoke(fixture("console.error('DO-NOT-LOG-SECRET'); process.exit(3)")),
    (error) => {
      assert.match(error.message, /exit 3/);
      assert.doesNotMatch(error.message, /DO-NOT-LOG-SECRET/);
      return true;
    },
  );
});

test("successful process exit with the wrong answer fails the smoke check", async () => {
  await assert.rejects(runSmoke(fixture("console.log('{}')")), /response contract/);
});

test("missing executables and invalid execution bounds fail explicitly", async () => {
  await assert.rejects(
    runSmoke({
      ...fixture(""),
      argv: ["/nonexistent-harness-smoke-command", "{model}", "{prompt}"],
    }),
    /unavailable/,
  );
  for (const timeoutMs of [0, -1, NaN, 2147483648])
    await assert.rejects(runSmoke({ ...fixture(""), timeoutMs }), /timeout/);
});

test("a timeout terminates the fixture process without retrying", async () => {
  await assert.rejects(
    runSmoke({ ...fixture("setInterval(() => {}, 1000)"), timeoutMs: 100 }),
    /timed out/,
  );
});

function manifestReady(directory, t) {
  const file = join(directory, "ready.json");
  let watcher;
  let timer;
  let finished = false;
  const cleanup = () => {
    watcher?.close();
    clearTimeout(timer);
  };
  t.after(cleanup);
  return new Promise((resolveManifest, reject) => {
    const finish = (error, data) => {
      if (finished) return;
      finished = true;
      cleanup();
      if (error) reject(error);
      else resolveManifest(data);
    };
    const inspect = () => {
      try {
        finish(undefined, JSON.parse(readFileSync(file, "utf8")));
      } catch (error) {
        if (error.code !== "ENOENT") finish(error);
      }
    };
    watcher = watch(directory, inspect);
    watcher.on("error", (error) => finish(error));
    timer = setTimeout(() => finish(new Error("Fixture did not report readiness.")), 5000);
    inspect();
  });
}

async function fixtureIsRunning(pid) {
  try {
    process.kill(pid, 0);
  } catch (error) {
    if (error.code === "ESRCH") return false;
    throw error;
  }
  if (process.platform === "linux") {
    try {
      return !/\)\s+[ZX]\s/.test(await readFile(`/proc/${pid}/stat`, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") return false;
      throw error;
    }
  }
  return true;
}

async function waitForFixtureExit(pid) {
  const deadline = performance.now() + 2000;
  while (await fixtureIsRunning(pid)) {
    assert.ok(performance.now() < deadline, "Owned fixture remained active.");
    await delay(20);
  }
}

async function launchLifecycleFixture(t, escaped = false) {
  const directory = await mkdtemp(join(tmpdir(), "smoke-lifecycle-test-"));
  const file = join(directory, "ready.json");
  const ready = manifestReady(directory, t);
  let manifest;
  const code = [
    'const fs = require("node:fs");',
    escaped
      ? 'const {spawn} = require("node:child_process"); const escaped = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], {detached:true, stdio:["ignore",1,2]}); escaped.unref();'
      : "",
    `const manifest = {pid: process.pid, cwd: process.cwd(), escapedPid: ${escaped ? "escaped.pid" : "null"}};`,
    `fs.writeFileSync(${JSON.stringify(file + ".tmp")}, JSON.stringify(manifest)); fs.renameSync(${JSON.stringify(file + ".tmp")}, ${JSON.stringify(file)});`,
    escaped ? "" : "setInterval(() => {}, 1000);",
  ].join("\n");
  const runner = spawn(
    process.execPath,
    [
      fileURLToPath(new URL("./harness-smoke.mjs", import.meta.url)),
      "--harness",
      "pi",
      "--model",
      "offline-lifecycle-fixture",
      "--argv-json",
      JSON.stringify([process.execPath, "-e", code, "{model}", "{prompt}"]),
      "--response-format",
      "text",
      "--timeout-ms",
      escaped ? "2000" : "30000",
    ],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
  runner.stdout.resume();
  runner.stderr.resume();
  const closed = once(runner, "close", { signal: AbortSignal.timeout(6000) });
  // Keep a pending close rejection handled if the readiness assertion fails first.
  closed.catch(() => {});
  t.after(async () => {
    if (runner.exitCode === null && runner.signalCode === null) runner.kill("SIGKILL");
    for (const pid of [manifest?.pid, manifest?.escapedPid]) {
      if (!pid) continue;
      try {
        process.kill(-pid, "SIGKILL");
      } catch (error) {
        if (error.code !== "ESRCH") throw error;
      }
    }
    if (manifest?.cwd) await rm(manifest.cwd, { recursive: true, force: true });
    await rm(directory, { recursive: true, force: true });
  });
  manifest = await ready;
  return { runner, closed, manifest };
}

for (const [signal, exitCode] of [
  ["SIGINT", 130],
  ["SIGTERM", 143],
])
  test(
    `CLI ${signal} stops its owned command and removes its temporary directory`,
    { skip: process.platform === "win32", timeout: 10000 },
    async (t) => {
      const { runner, closed, manifest } = await launchLifecycleFixture(t);
      assert.ok(runner.kill(signal));
      assert.deepEqual(await closed, [exitCode, null]);
      await waitForFixtureExit(manifest.pid);
      await assert.rejects(stat(manifest.cwd), { code: "ENOENT" });
    },
  );

test(
  "timeout settles even when an escaped descendant holds the output pipes",
  { skip: process.platform === "win32", timeout: 10000 },
  async (t) => {
    const { closed, manifest } = await launchLifecycleFixture(t, true);
    assert.deepEqual(await closed, [1, null]);
    await assert.rejects(stat(manifest.cwd), { code: "ENOENT" });
    assert.equal(
      await fixtureIsRunning(manifest.escapedPid),
      true,
      "No claim is made that external work stopped.",
    );
  },
);

test("normal completion removes only the runner's signal handlers", async () => {
  const signals = ["SIGINT", "SIGTERM"];
  const before = signals.map((signal) => process.listeners(signal));
  await runSmoke(fixture(`process.stdout.write(${JSON.stringify(text)})`));
  assert.deepEqual(
    signals.map((signal) => process.listeners(signal)),
    before,
  );
});

test("excess output is bounded rather than retained or logged", async () => {
  await assert.rejects(
    runSmoke(fixture("process.stdout.write('x'.repeat(2 * 1024 * 1024))")),
    /output limit/,
  );
});
