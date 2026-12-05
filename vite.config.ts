import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";
import packageJson from "./package.json" with { type: "json" };

export default defineConfig(() => {
  const appMeta: Record<string, string> = {
    APP_TITLE: packageJson.appTitle || "Machirun",
    APP_VERSION: packageJson.version || "1.0.0",
    APP_HOMEPAGE: packageJson.homepage || "",
    APP_DESCRIPTION: packageJson.description || "",
    APP_AUTHOR_NAME: packageJson.author?.name || "ANKRED",
    APP_AUTHOR_URL: packageJson.author?.url || "",
    APP_REPOSITORY_URL: packageJson.repository?.url || "",
  };

  return {
    root: resolve(import.meta.dirname, "src/pages"),
    publicDir: resolve(import.meta.dirname, "public"),
    define: {
      __APP_TITLE__: JSON.stringify(appMeta.APP_TITLE),
      __APP_VERSION__: JSON.stringify(appMeta.APP_VERSION),
      __APP_HOMEPAGE__: JSON.stringify(appMeta.APP_HOMEPAGE),
      __APP_DESCRIPTION__: JSON.stringify(appMeta.APP_DESCRIPTION),
      __APP_AUTHOR_NAME__: JSON.stringify(appMeta.APP_AUTHOR_NAME),
      __APP_AUTHOR_URL__: JSON.stringify(appMeta.APP_AUTHOR_URL),
      __APP_REPOSITORY_URL__: JSON.stringify(appMeta.APP_REPOSITORY_URL),
    },
    plugins: [
      machirunMapPlugin(),
      {
        name: "html-transform",
        transformIndexHtml: {
          order: "pre",
          handler: (html: string): string =>
            html.replace(/\{(.*?)\}/g, (match, key) => appMeta[key] ?? match),
        },
      },
      svelte({
        compilerOptions: {
          warningFilter: (warning) => !warning.code.startsWith("a11y_"),
        },
      }),
    ],
    build: {
      outDir: resolve(import.meta.dirname, "dist"),
      emptyOutDir: true,
      rollupOptions: {
        input: {
          passenger: resolve(import.meta.dirname, "src/pages/index.html"),
          download: resolve(
            import.meta.dirname,
            "src/pages/download/index.html",
          ),
        },
        output: {
          entryFileNames: "assets/[name].[hash].js",
          chunkFileNames: "assets/[name].[hash].js",
          assetFileNames: "assets/[name].[hash].[ext]",
        },
      },
    },
  };
});

/**
 * public/map/index.html にフルスクリーン表示用CSSを自動注入するプラグイン
 * （元のGISファイルを一切書き換えずに dev / build 両方で適用する）
 */
function machirunMapPlugin(): Plugin {
  const INJECT_STYLE = `<style>
html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
#map { width: 100vw !important; height: 100vh !important; }
</style></head>`;

  const patchHtml = (html: string): string =>
    html.includes("</head>") ? html.replace("</head>", INJECT_STYLE) : html;

  return {
    name: "machirun-map-fullscreen",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [url, query] = (req.url ?? "").split("?");

        // 末尾スラッシュなしの場合、src/pages または public 配下に index.html があればリダイレクト
        if (url && url !== "/" && !url.endsWith("/") && !url.includes(".")) {
          const rel = url.replace(/^\/+/, "");
          const pageHtml = resolve(
            import.meta.dirname,
            "src/pages",
            rel,
            "index.html",
          );
          const publicHtml = resolve(
            import.meta.dirname,
            "public",
            rel,
            "index.html",
          );

          if (existsSync(pageHtml) || existsSync(publicHtml)) {
            res.statusCode = 302;
            res.setHeader("Location", query ? `${url}/?${query}` : `${url}/`);
            res.end();
            return;
          }
        }

        // /map/ のフルスクリーンCSS注入
        if (url === "/map/" || url === "/map/index.html") {
          const mapHtmlPath = resolve(
            import.meta.dirname,
            "public/map/index.html",
          );
          if (existsSync(mapHtmlPath)) {
            const html = patchHtml(readFileSync(mapHtmlPath, "utf-8"));
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.end(html);
            return;
          }
        }

        next();
      });
    },
    closeBundle() {
      const distMapHtml = resolve(import.meta.dirname, "dist/map/index.html");
      if (existsSync(distMapHtml)) {
        const html = readFileSync(distMapHtml, "utf-8");
        writeFileSync(distMapHtml, patchHtml(html), "utf-8");
      }
    },
  };
}
