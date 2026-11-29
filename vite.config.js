import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "path";
import { generateLexiconShards } from "./scripts/build-lexicon-shards.mjs";
import { generateHomePacks } from "./scripts/build-home-packs.mjs";

generateLexiconShards();
generateHomePacks();

// Only the protected preview build of PR #1221 may call the production API.
// Production deploys and every other preview keep the existing target.
const thisPreviewUsesProductionApi =
  process.env.VERCEL_ENV === "preview" &&
  (process.env.VERCEL_GIT_COMMIT_REF === "cursor/bizuply-public-brand" ||
    String(process.env.VERCEL_GIT_PULL_REQUEST_ID || "") === "1221");

function reportEntryModules() {
  return {
    name: "report-entry-modules",
    generateBundle(_options, bundle) {
      if (process.env.ANALYZE_CHUNKS !== "1") return;
      const rows = [];
      for (const item of Object.values(bundle)) {
        if (item.type !== "chunk") continue;
        const interesting = item.isEntry || /WebsiteStudioPage|assets\/index-/.test(item.fileName);
        if (!interesting || item.code.length < 80000) continue;
        const mods = Object.entries(item.modules || {})
          .map(([id, meta]) => [meta.renderedLength || 0, id])
          .sort((a, b) => b[0] - a[0])
          .slice(0, 40);
        rows.push({ file: item.fileName, bytes: item.code.length, modules: mods });
      }
      fs.writeFileSync("/tmp/chunk-modules.json", JSON.stringify(rows, null, 2));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), reportEntryModules()],

  base: "/",

  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@api": path.resolve(__dirname, "src/api.js"),
      "@components": path.resolve(__dirname, "src/components"),
      "@pages": path.resolve(__dirname, "src/pages"),
      "@context": path.resolve(__dirname, "src/context"),

      "#minpath": path.resolve(__dirname, "node_modules/minpath/index.js"),
      "#minproc": path.resolve(__dirname, "node_modules/minproc/index.js"),
      "#minurl": path.resolve(__dirname, "node_modules/minurl/index.js"),

      "react-markdown": "markdown-to-jsx",
    },
  },

  optimizeDeps: {
    exclude: ["framer-motion"],
    include: [
      "react",
      "react-dom",
      "react-select",
      "chart.js",
      "react-chartjs-2",
      "jwt-decode",
      "react-phone-input-2",
    ],
  },

  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
    allowedHosts: true,
    headers: {
      "X-Robots-Tag": "noindex, nofollow",
    },
  },

  server: {
    port: 3000,
    allowedHosts: true,

    proxy: {
      "/compliance/api": {
        target: process.env.VITE_COMPLIANCE_PROXY_TARGET || "https://api.bizuply.com",
        changeOrigin: true,
        secure: false,
        timeout: 180000,
        proxyTimeout: 180000,
        rewrite: (proxyPath) => (
          /127\.0\.0\.1|localhost/.test(process.env.VITE_COMPLIANCE_PROXY_TARGET || "")
            ? proxyPath.replace(/^\/compliance/, "")
            : proxyPath
        ),
      },
      "/api": {
        // Prefer local API when VITE_API_PROXY_TARGET is set (e.g. http://localhost:5000)
        target:
          process.env.VITE_API_PROXY_TARGET || "https://api.bizuply.com",
        changeOrigin: true,
        secure: false,
        // AI generate + large site PUT can exceed default proxy timeouts
        timeout: 180000,
        proxyTimeout: 180000,
        rewrite: (proxyPath) => proxyPath.replace(/^\/api/, "/api"),
      },
    },

    watch: {
      ignored: ["**/.history/**"],
    },
  },

  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        marketing: path.resolve(__dirname, "marketing.html"),
      },
    },

    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },

  define: {
    "process.env.NODE_ENV": JSON.stringify(
      process.env.NODE_ENV || "development"
    ),
    "import.meta.env.VITE_THIS_PREVIEW_USES_PRODUCTION_API": JSON.stringify(
      thisPreviewUsesProductionApi ? "1" : ""
    ),
  },
});