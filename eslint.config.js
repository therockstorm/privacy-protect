import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import prettier from "eslint-config-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import sonarjs from "eslint-plugin-sonarjs";
import svelte from "eslint-plugin-svelte";
import globals from "globals";
import ts from "typescript-eslint";

export default defineConfig(
  {
    ignores: [
      ".svelte-kit/",
      ".vercel/",
      "**/*.cjs",
      "build/",
      "src/assets/template.js",
      "static/example*.html",
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  sonarjs.configs.recommended,
  ...svelte.configs["flat/recommended"],
  prettier,
  ...svelte.configs["flat/prettier"],
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { "simple-import-sort": simpleImportSort },
    rules: {
      "no-await-in-loop": "warn",
      "require-await": "warn",
      "simple-import-sort/imports": "warn",
      "sonarjs/no-nested-conditional": "off",
      "sort-keys": "warn",
      // Rules new in eslint-plugin-svelte 3 and sonarjs 4 that flag patterns
      // this app already used before the upgrade.
      "svelte/no-navigation-without-resolve": "off",
      "svelte/no-reactive-reassign": "off",
      "svelte/no-useless-mustaches": "off",
      "svelte/require-each-key": "off",
    },
  },
  {
    files: ["**/*.svelte", "**/*.svelte.ts"],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
);
