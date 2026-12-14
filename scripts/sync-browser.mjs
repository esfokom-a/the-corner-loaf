import { readFile, writeFile } from "node:fs/promises";
import { build } from "vite";

// GitHub Pages serves the repository root without a TypeScript build step.
const [result] = await build({
  configFile: false,
  build: {
    write: false,
    lib: { entry: "js/script.ts", formats: ["es"] },
    target: "es2022",
    minify: true,
  },
});
const [chunk] = result.output;
if (result.output.length !== 1 || chunk.type !== "chunk")
  throw new Error("Expected one self-contained browser module.");

const file = "assets/site.js";
const code =
  "// Generated from js/script.ts by npm run browser:sync.\n" + chunk.code;
if (process.argv.includes("--check")) {
  if ((await readFile(file, "utf8")) !== code)
    throw new Error(
      "Run npm run browser:sync to update the GitHub Pages bundle.",
    );
} else {
  await writeFile(file, code);
}
