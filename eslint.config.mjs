import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "test-assets/**",
    "test-downloads/**",
    "verification-screenshots/**",
    "create-test-assets.js",
    "verify-favicon-generator.js",
  ]),
]);

export default eslintConfig;
