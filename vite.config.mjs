import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import koppaPlugin from "@koppajs/koppajs-vite-plugin";

const workspaceRoot = fileURLToPath(new URL("..", import.meta.url));

// Preview unpublished guide changes without replacing the release dependency.
function workspaceDocs() {
  const manifest = new URL(
    "../koppajs-documentation/package.json",
    import.meta.url,
  );
  const { exports } = JSON.parse(readFileSync(manifest, "utf8"));
  return Object.entries(exports).map(([key, file]) => ({
    find:
      key === "."
        ? /^koppajs-documentation$/
        : `koppajs-documentation${key.slice(1)}`,
    replacement: fileURLToPath(new URL(file, manifest)),
  }));
}

export default defineConfig(({ mode }) => ({
  base: process.env.VITE_BASE_PATH || "/",
  server: {
    fs: {
      allow: [workspaceRoot],
    },
  },
  resolve: {
    alias: mode === "docs-workspace" ? workspaceDocs() : [],
    dedupe: ["@koppajs/koppajs-core", "@koppajs/koppajs-router"],
  },
  optimizeDeps: {
    exclude: [
      "koppajs-documentation",
      "koppajs-documentation/code-blocks",
      "koppajs-documentation/ecosystem",
      "koppajs-documentation/integration",
      "koppajs-documentation/routes",
    ],
  },
  plugins: [
    koppaPlugin({
      tsconfigFile: "./tsconfig.json",
    }),
  ],
}));
