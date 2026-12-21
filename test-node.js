/* test-node.js — the entry point a checker looks for.
 *
 * The suite is `tests/run_browser_tests.py`: it drives a real browser over the DevTools websocket and
 * prints `=== 139/139 passed ===`, which the fleet's `claims` gate cannot read — it looks for "N
 * passed", and "139/139" is a fraction. This runs the suite, reads the fraction and prints the total in
 * the fleet's own shape.
 *
 * It needs `websocket-client` on the Python side (`pip install websocket-client`) and a browser the
 * harness can attach to. Without them it exits non-zero rather than reporting a count it did not earn.
 */
"use strict";
const { spawnSync } = require("child_process");
const path = require("path");

const run = spawnSync("python3", [path.join(__dirname, "tests", "run_browser_tests.py")], { cwd: __dirname, encoding: "utf8", timeout: 300000 });
const out = String(run.stdout || "") + String(run.stderr || "");
const m = /(\d+)\/(\d+)\s+passed/.exec(out);
const passed = m ? Number(m[1]) : 0;
const total = m ? Number(m[2]) : 0;
if (!m) console.error(out.trim().split("\n").slice(-3).join("\n"));
console.log("\n" + passed + " passed, " + (total - passed) + " failed");
process.exit(run.status === 0 && m && passed === total ? 0 : 1);
