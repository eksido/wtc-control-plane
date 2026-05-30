import js from "@eslint/js";
import tseslint from "typescript-eslint";

const nodeGlobals = {
  Buffer: "readonly",
  console: "readonly",
  process: "readonly",
  URL: "readonly"
};

const browserGlobals = {
  console: "readonly",
  document: "readonly",
  File: "readonly",
  window: "readonly"
};

const sharedRules = {
  "array-callback-return": "error",
  "block-scoped-var": "error",
  curly: ["error", "multi-line"],
  "default-case-last": "error",
  eqeqeq: ["error", "always"],
  "no-console": "off",
  "no-else-return": "error",
  "no-empty": ["error", { allowEmptyCatch: false }],
  "no-implicit-coercion": "error",
  "no-multi-assign": "error",
  "no-param-reassign": "error",
  "no-return-await": "error",
  "no-template-curly-in-string": "error",
  "no-unneeded-ternary": "error",
  "object-shorthand": ["error", "always"],
  "prefer-const": "error",
  "prefer-template": "error",
  "sort-imports": ["error", { ignoreDeclarationSort: true, ignoreMemberSort: true }]
};

const withFiles = (configs, files) => configs.map((config) => ({ ...config, files }));

export default [
  {
    ignores: ["coverage/**", "dist/**", "node_modules/**", "wtc-control-plane-*.tgz"]
  },
  js.configs.recommended,
  ...withFiles(tseslint.configs.recommendedTypeChecked, ["src/**/*.ts"]),
  ...withFiles(tseslint.configs.stylisticTypeChecked, ["src/**/*.ts"]),
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.json"],
        tsconfigRootDir: import.meta.dirname
      }
    },
    rules: {
      ...sharedRules,
      "@typescript-eslint/no-base-to-string": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-unnecessary-type-conversion": "off",
      "@typescript-eslint/prefer-nullish-coalescing": "off",
      "@typescript-eslint/consistent-type-definitions": "off",
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/restrict-template-expressions": "off"
    }
  },
  ...withFiles(tseslint.configs.recommended, ["test/**/*.ts"]),
  ...withFiles(tseslint.configs.stylistic, ["test/**/*.ts"]),
  {
    files: ["test/**/*.ts"],
    languageOptions: {
      globals: {
        ...nodeGlobals
      }
    },
    rules: {
      ...sharedRules,
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }]
    }
  },
  {
    files: ["bin/**/*.js", "examples/**/*.mjs", "*.config.js", "*.config.ts"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: nodeGlobals
    },
    rules: sharedRules
  },
  {
    files: ["examples/frontend/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: browserGlobals
    },
    rules: sharedRules
  }
];
