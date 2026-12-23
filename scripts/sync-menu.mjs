import { stampMenu } from "./menu-version.mjs";
import { readFile, writeFile } from "node:fs/promises";
import { format } from "prettier";
import { runnerImport } from "vite";

// GitHub Pages currently serves index.html directly from main.
const {
  module: { menuItems },
} = await runnerImport("./ts/menu-data.ts");
const {
  module: { renderMenu },
} = await runnerImport("./ts/menu-renderer.ts");
const html = await readFile("index.html", "utf8");
const formatted = await format(renderMenu(html, menuItems), { parser: "html" });
const updated = stampMenu(formatted, menuItems);
if (process.argv.includes("--check")) {
  if (updated !== html.replaceAll("\r\n", "\n"))
    throw new Error("Run npm run menu:sync to update the published menu.");
} else {
  await writeFile("index.html", updated);
}

// A catalogue change affects both the static cards and the interactive basket.
await import("./sync-browser.mjs");
