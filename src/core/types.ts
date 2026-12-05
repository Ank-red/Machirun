/** 各OS向け最新リリースバイナリのダウンロードURL */
export interface ReleaseDownloadUrls {
  windows: string | null;
  rpm: string | null;
  deb: string | null;
  appImage: string | null;
}

/** GitHub Releases API の取得結果サマリー */
export interface DriverReleaseInfo {
  version: string;
  isPrerelease: boolean;
  htmlUrl: string;
  urls: ReleaseDownloadUrls;
}

/** ヘッダーのアクティブページ識別子 */
export type WebNavPage = "passenger" | "download" | "map";
