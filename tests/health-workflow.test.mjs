// Runs the real script from .github/workflows/health-check.yml against a small
// local server. Run with: node --test
// Needs bash, curl and jq (all on GitHub's machines); skipped where one is missing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const workflow = readFileSync(
  new URL("../.github/workflows/health-check.yml", import.meta.url),
  "utf8"
).replaceAll("\r", "");
const script = workflow.split("run: |\n")[1].replace(/^ {10}/gm, "");

const hasTools =
  spawnSync("bash", ["-c", "curl --version && jq --version"]).status === 0;
const options = { skip: hasTools ? false : "bash, curl or jq is missing" };

const healthy = [200, '{"status":"ok","database":"ok"}'];
const unhealthy = [503, '{"status":"error","database":"error"}'];
const outagePage = [502, "<h1>Bad gateway</h1>"];

// Starts a server that gives these answers in order (the last one repeats),
// runs the script against it and returns its exit code and output.
async function runCheck(answers) {
  let calls = 0;
  const server = createServer((_req, res) => {
    const [status, body] = answers[Math.min(calls++, answers.length - 1)];
    res.writeHead(status).end(body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const HEALTH_URL = `http://127.0.0.1:${server.address().port}/api/health`;
  try {
    return await new Promise((resolve, reject) => {
      const run = spawn("bash", ["-e", "-c", script], { env: { ...process.env, HEALTH_URL } });
      let output = "";
      run.stdout.on("data", (chunk) => (output += chunk));
      run.stderr.on("data", (chunk) => (output += chunk));
      run.on("error", reject);
      run.on("close", (code) => resolve({ code, output }));
    });
  } finally {
    server.close();
  }
}

test("scheduled check passes when the site is healthy", options, async () => {
  const { code, output } = await runCheck([healthy]);
  assert.equal(code, 0, output);
});

test("scheduled check passes when the site recovers on a retry", options, async () => {
  const { code, output } = await runCheck([outagePage, healthy]);
  assert.equal(code, 0, output);
  assert.doesNotMatch(output, /Bad gateway/);
});

test("scheduled check fails and shows the last answer once", options, async () => {
  const { code, output } = await runCheck([unhealthy]);
  assert.equal(code, 1, output);
  assert.equal(output.split('"database":"error"').length - 1, 1, output);
});
