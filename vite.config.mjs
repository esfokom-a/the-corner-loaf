import { defineConfig } from "vite";
import { menuItems } from "./js/menu-data.ts";
import { renderMenu } from "./js/menu-renderer.ts";

export default defineConfig({
  plugins: [
    {
      name: "weekly-menu",
      transformIndexHtml: {
        order: "pre",
        // Vite loads the sources. Static GitHub Pages uses the generated bundle.
        handler: (html) =>
          renderMenu(
            html.replace('src="assets/site.js"', 'src="js/script.ts"'),
            menuItems,
          ),
      },
    },
  ],
});
