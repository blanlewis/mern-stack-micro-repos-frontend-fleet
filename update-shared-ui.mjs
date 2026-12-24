// npm skips a local package whose version hasn't changed, so remove the
// installed copy first and let npm install copy it in again.
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

rmSync("node_modules/@tms/shared-ui", { recursive: true, force: true });
rmSync("node_modules/.package-lock.json", { force: true });
execSync("npm install", { stdio: "inherit" });
