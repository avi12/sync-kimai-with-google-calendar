import eslint from "@eslint/js";
import avi12 from "eslint-config-avi12";
import svelteEslint from "eslint-plugin-svelte";
import globals from "globals";
import svelteParser from "svelte-eslint-parser";
import tsEslint from "typescript-eslint";

for (const key in avi12[0].rules) {
  if (typeof avi12[0].rules[key] === "string") {
    avi12[0].rules[key] = "error";
  } else {
    avi12[0].rules[key][0] = "error";
  }
}

export default [
  eslint.configs.recommended,
  ...tsEslint.configs.recommended,
  ...svelteEslint.configs["flat/recommended"],
  ...avi12,
  {
    files: ["src/**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: {
        parser: tsEslint.parser
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        chrome: true
      }
    },
    rules: {
      "@stylistic/object-curly-newline": ["error", {
        ImportDeclaration: { multiline: true }
      }],
      "svelte/indent": ["error", {
        indent: 2,
        indentScript: true
      }],
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@stylistic/padding-line-between-statements": ["error", { blankLine: "always", prev: "if", next: "if" }]
    }
  },
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      parser: tsEslint.parser
    },
    rules: {
      "no-unused-vars": ["off"],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@stylistic/padding-line-between-statements": ["error", { blankLine: "always", prev: "if", next: "if" }]
    }
  }
];
