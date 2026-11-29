import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import packageJson from "./package.json" with { type: "json" };
import type { CommitEntry } from "./src/core/types";

/**
 * Gitのコミット履歴から変更履歴配列を生成する
 * @returns コミット情報の配列
 */
function getGitChangelog(): CommitEntry[] {
  try {
    const raw = execFileSync(
      "git",
      [
        "log",
        "--no-merges",
        "-n",
        "100",
        "--date=short",
        "--pretty=format:%h|%ad|%s|%D",
      ],
      { encoding: "utf-8" },
    );

    return raw
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [hash, date, subject, refs] = line.split("|");
        // -pre.1 等が後ろに続くプレリリースタグは安定版セクションの区切りにしない
        const tagMatch = refs?.match(
          /tag:\s*(?:app-v|v)?([0-9]+\.[0-9]+\.[0-9]+)(?![0-9A-Za-z.-])/,
        );
        let isVersionCommit = /^[0-9]+\.[0-9]+\.[0-9]+$/.test(subject.trim());
        if (/^0.4.*/i.test(subject.trim())) isVersionCommit = false;

        return {
          hash,
          date,
          subject,
          versionTag:
            tagMatch?.[1] ?? (isVersionCommit ? subject.trim() : undefined),
        };
      })
      .filter((entry) => {
        const trimmed = entry.subject.trim();
        const isDevCommit = /^dev(?:\([^)]+\))?\s*[:：]/i.test(trimmed);
        const isPreReleaseCommit =
          /^[0-9]+\.[0-9]+\.[0-9]+-[0-9A-Za-z.]+$/.test(trimmed);
        const isBetaCommit = /^0.4.*/i.test(trimmed);
        return !(
          isDevCommit ||
          isPreReleaseCommit ||
          (isBetaCommit && !entry.versionTag)
        );
      });
  } catch {
    return [];
  }
}

export default defineConfig(() => {
  const changelog = getGitChangelog();

  const appMeta: Record<string, string> = {
    APP_TITLE: packageJson.appTitle || "UnknownAppName",
    APP_VERSION: packageJson.version || "UnknownVersion",
    APP_HOMEPAGE: packageJson.homepage || "",
    APP_DESCRIPTION: packageJson.description || "",
    APP_AUTHOR_NAME: packageJson.author?.name || "UnknownAuthor",
    APP_AUTHOR_URL: packageJson.author?.url || "UnknownAuthor",
    APP_REPOSITORY_URL: packageJson.repository?.url || "",
  };

  const isTauriBuild = Boolean(process.env.TAURI_ENV_PLATFORM);

  return {
    define: {
      __APP_TITLE__: JSON.stringify(appMeta.APP_TITLE),
      __APP_VERSION__: JSON.stringify(appMeta.APP_VERSION),
      __APP_HOMEPAGE__: JSON.stringify(appMeta.APP_HOMEPAGE),
      __APP_DESCRIPTION__: JSON.stringify(appMeta.APP_DESCRIPTION),
      __APP_AUTHOR_NAME__: JSON.stringify(appMeta.APP_AUTHOR_NAME),
      __APP_AUTHOR_URL__: JSON.stringify(appMeta.APP_AUTHOR_URL),
      __APP_REPOSITORY_URL__: JSON.stringify(appMeta.APP_REPOSITORY_URL),
      __APP_CHANGELOG__: JSON.stringify(changelog),
    },
    optimizeDeps: {
      exclude: ["@jsquash/avif", "wasm-media-encoders"],
    },
    plugins: [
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
      emptyOutDir: true,
      rollupOptions: {
        input: {
          ...(isTauriBuild
            ? { driver: resolve(import.meta.dirname, "driver.html") }
            : {}),
          passenger: resolve(import.meta.dirname, "index.html"),
          download: resolve(import.meta.dirname, "download.html"),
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
