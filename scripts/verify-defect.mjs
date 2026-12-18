import { spawnSync } from "node:child_process";
import { stripVTControlCharacters } from "node:util";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

if (process.env.BASE_URL)
  throw new Error(
    "Defect verification requires the local sandbox, not an external target.",
  );
const output = "test-results/mutation";
const command = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(
  command,
  ["playwright", "test", "--project=api", "--grep", "@mutation-target"],
  {
    env: {
      ...process.env,
      DEMO_DEFECT: "shipping-boundary",
      PORT: "4273",
      REPORT_DIR: output,
    },
    encoding: "utf8",
  },
);
console.log(result.stdout);
console.error(result.stderr);
if (result.error || result.status !== 1)
  throw new Error("Expected exactly one deliberate test failure.");
const report = JSON.parse(readFileSync(output + "/results.json", "utf8"));
const executions = [];
function walk(suite) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) executions.push({ title: spec.title, test });
  }
  for (const child of suite.suites ?? []) walk(child);
}
for (const suite of report.suites) walk(suite);
const [execution] = executions;
const failure = execution?.test.results.at(-1);
const error = failure?.error?.message ?? "";
if (
  report.stats.unexpected !== 1 ||
  executions.length !== 1 ||
  !execution.title.startsWith("API-09 ") ||
  !error.includes("Shipping must be free at the $100 inclusive boundary")
) {
  throw new Error("Negative control did not fail for the expected assertion.");
}
mkdirSync("evidence", { recursive: true });
writeFileSync(
  "evidence/seeded-defect.json",
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      type: "intentional negative control",
      test: execution.title,
      expectedOutcome: "failed pricing assertion",
      observedOutcome: failure.status,
      assertion: stripVTControlCharacters(error),
      verification:
        "The test detected the seeded defect. The script itself exits successfully only on this specific failure.",
    },
    null,
    2,
  ) + "\n",
);
console.log(
  "Negative control verified: API-09 detected the shipping boundary defect.",
);
