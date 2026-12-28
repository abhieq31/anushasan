const expoConfig = require("eslint-config-expo/flat");

module.exports = [
  {
    ignores: [
      "dist/**",
      ".expo/**",
      "node_modules/**",
      "sources/**",
      "public/**",
      "metro.config.js",
      "eslint.config.js",
    ],
  },
  ...expoConfig,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    files: ["scripts/**/*.ts", "tests/**/*.ts", "e2e/**/*.ts", "playwright.config.ts"],
    languageOptions: {
      globals: {
        process: "readonly",
        console: "readonly",
        Buffer: "readonly",
        URL: "readonly",
        URLSearchParams: "readonly",
        TextDecoder: "readonly",
        fetch: "readonly",
        setTimeout: "readonly",
        navigator: "readonly",
        caches: "readonly",
        window: "readonly",
        document: "readonly",
      },
    },
    rules: {
      "import/no-unresolved": "off",
    },
  },
];
