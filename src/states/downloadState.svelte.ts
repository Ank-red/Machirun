import type { DriverReleaseInfo, ReleaseDownloadUrls } from "../core/types";

/** Machirun Driver 公式リポジトリ URL */
export const DRIVER_REPO_URL = "https://github.com/Ank-red/machirun-driver";

/** Machirun Driver Releases ページ URL */
export const DRIVER_RELEASES_URL = `${DRIVER_REPO_URL}/releases`;

/** アーカイブ構造のツリー図 */
export const ARCHIVE_TREE_SAMPLE = `example_route.mchrn (ZIP Archive)
├── preset.json                  # 路線・レイヤー・進行パターン定義 (UTF-8, Deflate Level 9)
├── timetable.csv                # OptDia互換 運行ダイヤグラム (UTF-8, Deflate Level 9)
├── image/
│   └── <16文字のhashId>.avif    # 透過対応AVIF画像 (無圧縮 Store Level 0)
└── audio/
    └── <16文字のhashId>.opus    # Ogg Opus音声 (無圧縮 Store Level 0)`;

/** preset.json の構造サンプル */
export const PRESET_JSON_SAMPLE = JSON.stringify(
  {
    meta: { name: "町林駅〜瀬河原線 (下り)" },
    images: {
      a1b2c3d4e5f60001: {
        fileName: "a1b2c3d4e5f60001.avif",
        originalName: "base_normal.png",
      },
    },
    layerSlots: {
      stop: {
        name: "停留所名レイヤー",
        linkedToCsvStop: true,
        defaultItemId: "",
        items: { 0: "a1b2c3d4e5f60002" },
      },
    },
    audios: {
      f1e2d3c4b5a60001: {
        fileName: "f1e2d3c4b5a60001.opus",
        originalName: "announce_01.wav",
      },
    },
    audioGroups: {
      1: {
        name: "チャイム＋始発案内",
        audioIds: ["f1e2d3c4b5a60000", "f1e2d3c4b5a60001"],
      },
    },
    audioSlots: {
      announce: {
        name: "次停留所放送",
        linkedToCsvStop: true,
        inheritPrevious: false,
        items: { 0: "group:1", 1: "__NONE__" },
      },
    },
    lcdGroups: {
      1: {
        name: "通常走行ループ",
        loop: true,
        slides: [
          {
            baseImageId: "a1b2c3d4e5f60001",
            durationSec: 8,
            visibleLayers: ["stop", "fare"],
            layerOverrides: {},
          },
        ],
      },
    },
    stopLcdOverrides: {
      0: { phase_announce: 2 },
    },
    progressionPhases: [
      {
        id: "phase_announce",
        label: "次停留所案内",
        lcdGroupNo: 1,
        playAudioSlots: ["announce"],
        applyAtFirstStop: false,
        applyAtMiddleStops: true,
        applyAtLastStop: true,
      },
    ],
    actions: [],
    interrupts: [
      {
        id: "intr_stop_btn",
        label: "次止まります (降車ボタン)",
        shortcutKey: "Space",
        lcdGroupNo: 2,
        playAudioSlots: [],
        playAudioId: "f1e2d3c4b5a60099",
      },
    ],
  },
  null,
  2,
);

interface GitHubAsset {
  name?: string;
  browser_download_url?: string;
}

interface GitHubRelease {
  tag_name?: string;
  prerelease?: boolean;
  draft?: boolean;
  html_url?: string;
  assets?: GitHubAsset[];
}

function parseReleaseAssets(assets: GitHubAsset[] = []): ReleaseDownloadUrls {
  const urls: ReleaseDownloadUrls = {
    windows: null,
    rpm: null,
    deb: null,
    appImage: null,
  };
  for (const asset of assets) {
    const name = asset.name ?? "";
    const url = asset.browser_download_url ?? "";
    if (!url) continue;
    if (name.endsWith("-setup.exe")) urls.windows = url;
    else if (name.endsWith(".rpm")) urls.rpm = url;
    else if (name.endsWith(".deb")) urls.deb = url;
    else if (name.endsWith(".AppImage")) urls.appImage = url;
  }
  return urls;
}

/**
 * ダウンロード・仕様書ページの状態管理クラス
 */
class DownloadState {
  /** 現在選択されている表示タブ */
  activeTab = $state<"download" | "spec">("download");

  /** リリース情報の読み込み中フラグ */
  isLoading = $state(true);

  /** 最新リリースの取得結果 */
  release = $state<DriverReleaseInfo | null>(null);

  /** リリース取得に失敗した場合のエラーメッセージ */
  errorMessage = $state<string | null>(null);

  /**
   * Machirun Driver の最新リリース情報を GitHub Releases API から取得する
   * （安定版が未公開の場合は最新プレリリースへフォールバック）
   */
  async fetchLatestRelease(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = null;

    try {
      let data: GitHubRelease | null = null;
      const latestRes = await fetch(
        "https://api.github.com/repos/Ank-red/machirun-driver/releases/latest",
      );

      if (latestRes.ok) {
        data = (await latestRes.json()) as GitHubRelease;
      } else {
        const listRes = await fetch(
          "https://api.github.com/repos/Ank-red/machirun-driver/releases?per_page=5",
        );
        if (listRes.ok) {
          const list = (await listRes.json()) as GitHubRelease[];
          data = list.find((item) => !item.draft) ?? null;
        }
      }

      if (!data || !data.tag_name) {
        this.release = null;
        return;
      }

      this.release = {
        version: data.tag_name,
        isPrerelease: Boolean(data.prerelease),
        htmlUrl: data.html_url || DRIVER_RELEASES_URL,
        urls: parseReleaseAssets(data.assets),
      };
    } catch (err) {
      console.error("Failed to fetch Machirun Driver releases:", err);
      this.errorMessage =
        "最新リリースの取得に失敗しました。GitHub Releases ページから直接ダウンロードしてください。";
    } finally {
      this.isLoading = false;
    }
  }
}

export const downloadState = new DownloadState();
