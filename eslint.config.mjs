import js from "@eslint/js";

export default [
  { ignores: ["docs/.vitepress/cache/**", "docs/.vitepress/dist/**", "docs/public/**"] },
  {
    ...js.configs.recommended,
    files: [
      "scripts/harness-smoke.mjs",
      "scripts/harness-smoke.test.mjs",
      "scripts/docs/**/*.mjs",
      "scripts/skills/**/*.mjs",
      "scripts/quality/**/*.mjs",
      "commitlint.config.mjs",
      "docs/.vitepress/**/*.mjs",
      "eslint.config.mjs",
    ],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        process: "readonly",
        Buffer: "readonly",
        URL: "readonly",
        console: "readonly",
        fetch: "readonly",
        AbortSignal: "readonly",
        Response: "readonly",
        structuredClone: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
      },
    },
  },
];
