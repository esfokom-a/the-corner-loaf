import { defineConfig } from "vite";
import { menuItems } from "./js/menu-data.ts";
import { renderMenu } from "./js/menu-renderer.ts";

export default defineConfig({
  plugins: [
    {
      name: "weekly-menu",
      transformIndexHtml: {
        order: "pre",
        handler: (html) => renderMenu(html, menuItems),
      },
    },
  ],
});
