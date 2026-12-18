import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const input = process.argv[2] ?? "test-results/results.json";
const target = process.argv[3] ?? "evidence/verified-run.json";
const bytes = readFileSync(input);
const report = JSON.parse(bytes.toString("utf8"));
const cases = [];
function walk(suite) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      cases.push({
        id: spec.title.split(" ")[0],
        title: spec.title,
        project: test.projectName,
        outcome: test.status,
        attempts: test.results.map((result) => ({
          status: result.status,
          durationMs: result.duration,
        })),
      });
    }
  }
  for (const child of suite.suites ?? []) walk(child);
}
for (const suite of report.suites) walk(suite);
const totals = Object.fromEntries(
  [...new Set(cases.map((test) => test.project))].map((project) => {
    const tests = cases.filter((test) => test.project === project);
    return [
      project,
      {
        executions: tests.length,
        expected: tests.filter((test) => test.outcome === "expected").length,
        unexpected: tests.filter((test) => test.outcome === "unexpected")
          .length,
      },
    ];
  }),
);
let browser = "Playwright-managed browser; see project configuration";
if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) {
  browser = execFileSync(
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    ["--version"],
    { encoding: "utf8" },
  ).trim();
}
mkdirSync("evidence", { recursive: true });
const summary = {
  source: input,
  sourceSha256: createHash("sha256").update(bytes).digest("hex"),
  generatedAt: new Date().toISOString(),
  node: process.version,
  browser,
  runner: JSON.parse(
    readFileSync("node_modules/@playwright/test/package.json", "utf8"),
  ).version,
  stats: report.stats,
  projects: totals,
  caseExecutions: cases,
};
writeFileSync(target, JSON.stringify(summary, null, 2) + "\n");
console.log(JSON.stringify({ stats: report.stats, projects: totals }, null, 2));
