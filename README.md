# Machirun (まちるん)

VRChatワールド「町林市 - ドライブ＆フライト」向け Web アプリケーション（運行位置案内・町林市マップ・`Machirun Driver` ダウンロード／`.mchrn` 仕様書ポータル）。

※運転手向けの車載器システム・停留所エディタ・放送配信デスクトップアプリは [`machirun-driver`](https://github.com/Ank-red/machirun-driver) リポジトリへ分離されています。

## ドキュメント

- [コーディング規約 (Coding Standards)](./README/CODING_STANDARDS.md)

## 開発コマンド

```bash
# 依存パッケージのインストール
bun install

# 開発サーバー起動 (Web)
bun run dev

# 本番ビルド (Cloudflare Pages 出力先: dist/)
bun run build

# 型・構文・フォーマットチェック（自動整形含む）
bun run check

# CI 用チェック（書き込みなし）
bun run check:ci

# AIコンテキスト用Markdown出力 (context_machirun.md)
bun run context
```
