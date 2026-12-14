import { readdirSync } from "node:fs";

// With allowJs disabled, tsc silently skips standalone JavaScript files.
const unexpected = readdirSync("js", { recursive: true }).filter((file) =>
  /\.[cm]?jsx?$/i.test(file),
);
if (unexpected.length) {
  console.error("Use TypeScript for application sources in js/", ...unexpected);
  process.exitCode = 1;
}
