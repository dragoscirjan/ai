import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

export const smokePrompt =
  'Compute 17 + 25. Return only a JSON object with exactly two keys: "marker" must be "background-agents-smoke", and "sum" must be the numeric result. Do not use tools, read files, or delegate work. Do not include markdown or commentary.';

const harnesses = ["pi", "claude-code", "opencode-v1", "opencode-v2"];
const formats = ["text", "claude-json", "opencode-jsonl"];
const outputLimit = 1024 * 1024;
const defaults = {
  pi: {
    argv: [
      "pi",
      "--print",
      "--no-tools",
      "--no-extensions",
      "--no-mcp",
      "--no-skills",
      "--no-prompt-templates",
      "--no-context-files",
      "--no-session",
      "--model",
      "{model}",
      "{prompt}",
    ],
    responseFormat: "text",
  },
  "claude-code": {
    argv: [
      "claude",
      "--bare",
      "--print",
      "--tools",
      "",
      "--strict-mcp-config",
      "--mcp-config",
      '{"mcpServers":{}}',
      "--no-session-persistence",
      "--output-format",
      "json",
      "--model",
      "{model}",
      "{prompt}",
    ],
    responseFormat: "claude-json",
  },
};

export function buildInvocation({ harness, model, argv, responseFormat }) {
  if (!harnesses.includes(harness)) throw new Error("Select a supported harness.");
  if (typeof model !== "string" || !model.trim() || model.includes("\0"))
    throw new Error("An explicit configured model is required.");
  if (argv === undefined && !defaults[harness])
    throw new Error("OpenCode requires an explicit version-specific argv array.");
  if (argv !== undefined && !responseFormat)
    throw new Error("An explicit response-format is required with custom argv.");
  const template = argv === undefined ? defaults[harness].argv : argv;
  const format = responseFormat === undefined ? defaults[harness]?.responseFormat : responseFormat;
  if (!formats.includes(format)) throw new Error("Select a supported response-format.");
  if (
    !Array.isArray(template) ||
    !template.length ||
    typeof template[0] !== "string" ||
    !template[0] ||
    template[0].includes("{")
  )
    throw new Error("argv must start with an executable.");
  for (const token of template)
    if (
      typeof token !== "string" ||
      token.includes("\0") ||
      (/[{](?:model|prompt)[}]/.test(token) && token !== "{model}" && token !== "{prompt}")
    )
      throw new Error("argv requires strings and standalone model/prompt placeholders.");
  if (!template.includes("{model}") || !template.includes("{prompt}"))
    throw new Error("argv requires standalone model and prompt placeholders.");
  return {
    argv: template.map((token) =>
      token === "{model}" ? model : token === "{prompt}" ? smokePrompt : token,
    ),
    responseFormat: format,
  };
}

export function decodeResponse(stdout, format) {
  if (format === "text") return stdout.trim();
  if (format === "claude-json") {
    let result;
    try {
      result = JSON.parse(stdout);
    } catch {
      throw new Error("Invalid Claude JSON response.");
    }
    if (result?.type !== "result" || result.is_error !== false || typeof result.result !== "string")
      throw new Error("Claude did not return a successful final result.");
    return result.result;
  }
  if (format === "opencode-jsonl") {
    let events;
    try {
      events = stdout
        .split("\n")
        .filter((line) => line.trim())
        .map((line) => JSON.parse(line));
    } catch {
      throw new Error("Invalid OpenCode event stream.");
    }
    if (events.some((event) => event?.type === "error"))
      throw new Error("OpenCode reported an error.");
    const text = events
      .filter((event) => event?.type === "text" && typeof event.part?.text === "string")
      .map((event) => event.part.text)
      .join("");
    if (!text) throw new Error("OpenCode returned no final text.");
    return text;
  }
  throw new Error("Unsupported response-format.");
}

export function verifyAnswer(text) {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("Invalid smoke response contract.");
  }
  if (
    !value ||
    Object.keys(value).sort().join(",") !== "marker,sum" ||
    value.marker !== "background-agents-smoke" ||
    value.sum !== 42
  )
    throw new Error("Incorrect smoke response contract.");
  return value;
}

export async function runSmoke(options) {
  const invocation = buildInvocation(options);
  const timeoutMs = options.timeoutMs ?? 120000;
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0 || timeoutMs > 2147483647)
    throw new Error("The timeout must be a positive integer within the Node.js timer range.");
  const cwd = await mkdtemp(join(tmpdir(), "background-agent-smoke-"));
  try {
    const stdout = await new Promise((resolveOutput, reject) => {
      const child = spawn(invocation.argv[0], invocation.argv.slice(1), {
        cwd,
        shell: false,
        detached: process.platform !== "win32",
        stdio: ["ignore", "pipe", "pipe"],
      });
      let output = "";
      let bytes = 0;
      let failure;
      let settled = false;
      let timer;
      const signalHandlers = new Map();
      const finish = (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        for (const [signal, handler] of signalHandlers) process.off(signal, handler);
        if (error) {
          child.stdout.destroy();
          child.stderr.destroy();
          child.unref();
          reject(error);
        } else resolveOutput(output);
      };
      const terminate = (message, signal) => {
        if (settled) return;
        failure ??= Object.assign(new Error(message), { signal });
        try {
          if (process.platform !== "win32" && child.pid) process.kill(-child.pid, "SIGKILL");
          else child.kill("SIGKILL");
        } catch {
          /* A wrapper may have exited while a descendant still holds its pipes. */
        }
        finish(failure);
      };
      for (const signal of ["SIGINT", "SIGTERM"]) {
        const handler = () => terminate(`Harness smoke command interrupted by ${signal}.`, signal);
        signalHandlers.set(signal, handler);
        process.once(signal, handler);
      }
      timer = setTimeout(() => terminate("Harness smoke command timed out."), timeoutMs);
      child.stdout.setEncoding("utf8");
      child.stdout.on("data", (chunk) => {
        bytes += Buffer.byteLength(chunk);
        if (bytes > outputLimit) terminate("Harness smoke output limit exceeded.");
        else output += chunk;
      });
      child.stderr.on("data", (chunk) => {
        bytes += chunk.length;
        if (bytes > outputLimit) terminate("Harness smoke output limit exceeded.");
      });
      child.on("error", (error) =>
        finish(
          new Error(
            error.code === "ENOENT"
              ? "Harness command unavailable."
              : "Harness command could not start.",
          ),
        ),
      );
      child.on("close", (code, signal) =>
        finish(
          failure ??
            (code === 0
              ? undefined
              : new Error(
                  `Harness command failed with ${signal ? `signal ${signal}` : `exit ${code}`}. Provider output is not logged.`,
                )),
        ),
      );
    });
    verifyAnswer(decodeResponse(stdout, invocation.responseFormat));
    return { status: "passed", harness: options.harness, check: "structured-output", sum: 42 };
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      harness: { type: "string" },
      model: { type: "string" },
      "argv-json": { type: "string" },
      "response-format": { type: "string" },
      "timeout-ms": { type: "string" },
      help: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log(
      "Opt-in CLI/model smoke check. May incur provider charges or download an explicitly selected package.\n--harness pi|claude-code|opencode-v1|opencode-v2 --model MODEL\n[--argv-json '[EXECUTABLE, ..., {model}, {prompt}]' --response-format text|claude-json|opencode-jsonl]\n[--timeout-ms 120000]\nOpenCode requires explicit version-specific argv and response format. Credentials belong in the harness configuration, not argv. This does not test child-agent orchestration.",
    );
    return;
  }
  let argv;
  if (values["argv-json"]) {
    try {
      argv = JSON.parse(values["argv-json"]);
    } catch {
      throw new Error("argv-json must be a JSON argument array.");
    }
  }
  const result = await runSmoke({
    harness: values.harness,
    model: values.model,
    argv,
    responseFormat: values["response-format"],
    timeoutMs: values["timeout-ms"] === undefined ? undefined : Number(values["timeout-ms"]),
  });
  console.log(JSON.stringify(result));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch((error) => {
    console.error(JSON.stringify({ status: "failed", error: error.message }));
    process.exitCode = error.signal === "SIGINT" ? 130 : error.signal === "SIGTERM" ? 143 : 1;
  });
