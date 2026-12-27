// Fails the build when a policy fact needs review or text calls a past date "scheduled".
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { policyFacts } from "../src/lib/data/policy-facts.ts";
import { findPolicyProblems } from "./policy-checks.mjs";

const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const files = walk("src")
  .filter((f) => /\.tsx?$/.test(f) && !/corrections|fuel-duty-timeline/.test(f))
  .map((path) => ({ path, text: readFileSync(path, "utf8") }));

const problems = findPolicyProblems(policyFacts, files, new Date().toISOString().slice(0, 10));
if (problems.length) {
  console.error("Policy check failed:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log("Policy check passed.");
