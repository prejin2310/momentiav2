import babelParser from "@babel/eslint-parser";
import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import turboPlugin from "eslint-plugin-turbo";
import onlyWarn from "eslint-plugin-only-warn";
import globals from "globals";
import { jsxUsesVars } from "./jsx-uses-vars.js";

/**
 * A shared ESLint configuration for the repository.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
export const config = [
  js.configs.recommended,
  eslintConfigPrettier,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      globals: globals.node,
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          parserOpts: { plugins: ["jsx"] },
        },
      },
    },
    plugins: {
      turbo: turboPlugin,
      momentia: { rules: { "jsx-uses-vars": jsxUsesVars } },
    },
    rules: {
      "turbo/no-undeclared-env-vars": "warn",
      "momentia/jsx-uses-vars": "error",
    },
  },
  {
    plugins: {
      onlyWarn,
    },
  },
  {
    files: ["**/*.{js,jsx}"],
    ignores: ["src/components/ToastProvider.jsx", "src/utils/toast.js"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["goey-toast", "goey-toast/*", "sonner", "sonner/*"],
              message:
                "Use Momentia's shared ToastProvider and toast utility from @repo/ui.",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ["dist/**"],
  },
];
