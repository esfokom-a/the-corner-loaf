import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    files: ["js/**/*.{js,ts}"],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: globals.browser,
      sourceType: "module",
    },
  },
  {
    files: ["js/**/*.ts"],
    extends: [tseslint.configs.recommended],
  },
);
