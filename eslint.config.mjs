import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next";

export default defineConfig([
  globalIgnores([
    "plugin.js",
    "sdk/**",
    "src/**",
    "test/**",
    "scripts/**",
    ".kino-docs/**",
    ".next/**",
    "node_modules/**",
  ]),
  ...next,
]);
