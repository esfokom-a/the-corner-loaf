import { stampMenu } from "./scripts/menu-version.mjs";
import { defineConfig } from "vite";
import { menuItems } from "./ts/menu-data.ts";
import { renderMenu } from "./ts/menu-renderer.ts";

export default defineConfig({
  plugins: [
    {
      name: "weekly-menu",
      transformIndexHtml: {
        order: "pre",
        // Vite loads the sources. Static GitHub Pages uses the generated bundle.
        handler: (html) =>
          renderMenu(
            stampMenu(html, menuItems).replace(
              'src="assets/site.js"',
              'src="ts/script.ts"',
            ),
            menuItems,
          ),
      },
    },
  ],
});
