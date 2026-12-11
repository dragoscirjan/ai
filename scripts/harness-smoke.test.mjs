import assert from "node:assert/strict";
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

test("excess output is bounded rather than retained or logged", async () => {
  await assert.rejects(
    runSmoke(fixture("process.stdout.write('x'.repeat(2 * 1024 * 1024))")),
    /output limit/,
  );
});
