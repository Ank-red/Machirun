# Machirun Ecosystem 開発環境・バージョン管理・リリース処理 横断調査レポート

- **調査日**: 2026-12-05
- **対象リポジトリ**: `machirun` / `machirun-beluga` / `machirun-driver` / `toolkit-mapu` / `vr-overlay`
- **調査範囲**: パッケージ・依存管理、バージョン定義・ビルド設定、CI/CD・リリース手順、ドキュメント・自動化スクリプト（`src/` 等のソースコード本体は対象外）

---

## 1. 5プロジェクト横断比較表

### 1-1. 基盤・開発環境・依存関係

| 項目                    | `machirun`                                            | `machirun-beluga`                                                  | `machirun-driver`                                                  | `toolkit-mapu`                                                | `vr-overlay`                                               |
| :---------------------- | :---------------------------------------------------- | :----------------------------------------------------------------- | :----------------------------------------------------------------- | :------------------------------------------------------------ | :--------------------------------------------------------- |
| **種別**                | Web ポータル (MPA)                                    | デスクトップアプリ                                                 | デスクトップアプリ                                                 | CLI / TS ライブラリ                                           | Rust ライブラリクレート                                    |
| **主要スタック**        | Bun + Vite + Svelte 5                                 | Tauri v2 + Rust + SvelteKit (SPA) + Bun                            | Tauri v2 + Rust + Svelte 5 (Vite SPA) + Bun                        | Bun + TypeScript                                              | Pure Rust (OpenVR 動的ロード)                              |
| **パッケージ管理**      | Bun (`bun.lock`)                                      | Bun (`bun.lock`) + Cargo (`Cargo.lock`)                            | Bun (`bun.lock`) + Cargo (`Cargo.lock`)                            | Bun (`bun.lock`)                                              | Cargo (`Cargo.lock` は `.gitignore`)                       |
| **Svelte / Kit**        | Svelte `^5.60.0` (Kit なし)                           | Svelte `^5.60.2` + Kit `^2.70.4` (`adapter-static`)                | Svelte `^5.60.0` (Kit なし)                                        | —                                                             | —                                                          |
| **Vite / 設定形式**     | Vite `^8.4.1` (`vite.config.ts`)                      | Vite `^8.4.1` (`vite.config.js`)                                   | Vite `^8.4.1` (`vite.config.ts`)                                   | —                                                             | —                                                          |
| **TypeScript**          | `typescript ^6.0.3` + `@typescript/native` (`~7.0.2`) | `typescript ~6.0.3` (`@typescript/native` なし)                    | `typescript ^6.0.3` + `@typescript/native` (`~7.0.2`)              | `peerDependencies`: `typescript ^7.0.2`                       | —                                                          |
| **Rust Edition / MSRV** | —                                                     | `edition = "2024"` / MSRV 未指定                                   | `edition = "2024"` / `rust-version = "1.90"`                       | —                                                             | `edition = "2024"` / MSRV 未指定                           |
| **Tauri / プラグイン**  | —                                                     | `tauri 2` / `@tauri-apps/* ^2.13.0`                                | `tauri 2.13` / `tauri-build 2.8` / `@tauri-apps/* ^2.13.0`         | —                                                             | —                                                          |
| **エコシステム内依存**  | —                                                     | `@ankred/toolkit-mapu` (GitHub直参照), `vr-overlay` (Git直参照)    | `hooks.nsh` / `buildMigrationManifest.ts` で旧 `machirun` から移行 | Beluga (`bunScript/mapuBridge.ts`) から利用                   | Beluga から利用 (Driver も将来予定)                        |
| **外部ランタイム依存**  | Cloudflare Pages (`wrangler`)                         | R2 接続情報 (`.env` / ビルド時埋込), VRChat OSC, Docker (mapu経由) | FFmpeg サイドカー (`fetch:ffmpeg`)                                 | Docker (`opendronemap/odm`, `osgeo/gdal`), `djxl`, VRChat OSC | SteamVR (`openvr_api.dll` / `vrclient_x64.dll` 実行時検出) |
| **ライセンス**          | `GPL-3.0-only`                                        | `GPL-3.0-only`                                                     | `GPL-3.0-only`                                                     | `GPL-3.0-only`                                                | `GPL-3.0-only` (フォントは OFL 1.1)                        |

### 1-2. バージョン定義・スクリプト・ビルド設定

| 項目                     | `machirun`                                                                              | `machirun-beluga`                                                                       | `machirun-driver`                                                                       | `toolkit-mapu`                                                                   | `vr-overlay`              |
| :----------------------- | :-------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------- | :------------------------ |
| **現在バージョン**       | `1.0.0`                                                                                 | `1.0.2-pre.1`                                                                           | `1.3.1`                                                                                 | `1.0.2`                                                                          | `0.1.0`                   |
| **バージョン定義箇所**   | `package.json`                                                                          | `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `Cargo.lock`       | `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `Cargo.lock`       | `package.json`                                                                   | `Cargo.toml`              |
| **バージョン同期手段**   | 手動（固定 `1.0.0` 運用）                                                               | `bunScript/release.ts` で 4 箇所一括同期                                                | `bunScript/release.ts` で 4 箇所一括同期                                                | 手動                                                                             | 手動                      |
| **`tsconfig.json` 方針** | `@tsconfig/svelte` 継承 + `ES2023` + `erasableSyntaxOnly` + `noUnusedLocals/Parameters` | `./.svelte-kit/tsconfig.json` 継承 + `strict` (`noUnused*` / `erasableSyntaxOnly` なし) | `@tsconfig/svelte` 継承 + `ES2023` + `erasableSyntaxOnly` + `noUnusedLocals/Parameters` | 独立設定 (`ESNext`, `Preserve`, `noUncheckedIndexedAccess`, `noUnused* = false`) | —                         |
| **Dev ポート / 出力先**  | Vite 既定 (`5173`) / `dist/`                                                            | `1420` (`strictPort`) / `build/`                                                        | `5173` (`strictPort`) / `dist/`                                                         | ビルド工程なし (`.ts` 直接公開)                                                  | `target/`                 |
| **`check` スクリプト**   | `svelte-check --tsgo` + `bun check`                                                     | `svelte-kit sync && svelte-check` (`--tsgo` / `bun check` なし)                         | `svelte-check --tsgo` + `bun check`                                                     | `bun check && bun fmt`                                                           | なし (`cargo fmt/clippy`) |
| **Tauri 実行スクリプト** | —                                                                                       | `tauri`, `tauri:build` (`tauri:dev` なし)                                               | `tauri:dev`, `tauri:build` (NSIS のみ・updater 無効オプション付)                        | —                                                                                | —                         |
| **更新スクリプト**       | `update`: `bun update`                                                                  | なし                                                                                    | `update`: `bun update && cargo update`                                                  | なし                                                                             | なし                      |
| **AI コンテキスト出力**  | `context` → `context_machirun.md`                                                       | `context` → `context_machirun-beluga.md`                                                | `context` → `context_machirun-driver.md`                                                | `context` → `context_toolkit-mapu.md` (256KB 上限あり)                           | なし                      |

### 1-3. CI/CD・リリース手順・ドキュメント整備

| 項目                             | `machirun`                                       | `machirun-beluga`                                                      | `machirun-driver`                                                          | `toolkit-mapu`                                     | `vr-overlay`            |
| :------------------------------- | :----------------------------------------------- | :--------------------------------------------------------------------- | :------------------------------------------------------------------------- | :------------------------------------------------- | :---------------------- |
| **GitHub Actions**               | `.github/workflows/deploy.yml`                   | `.github/workflows/release.yml`                                        | `.github/workflows/release.yml`                                            | **なし**                                           | **なし**                |
| **トリガー**                     | `push` (`prime` ブランチ)                        | `push` (`v*` タグ) / `workflow_dispatch` (`prerelease` bool)           | `push` (`v*` タグ) / `workflow_dispatch` (`version_tag` string)            | —                                                  | —                       |
| **CI 検証ゲート**                | `bun run check` → `bun run build`                | `build:bridge` → `bun run check` → `cargo fmt/clippy` → `cargo test`   | `bun run check` → `fetch:ffmpeg` → `cargo fmt/clippy` → `cargo test --lib` | —                                                  | —                       |
| **ビルド / 配布先**              | Cloudflare Pages (`machirun` / `prime` ブランチ) | GitHub Releases (Win NSIS + Linux deb/rpm/AppImage + `latest.json`)    | GitHub Releases (Win NSIS + Linux deb/rpm/AppImage + `latest.json`)        | ローカル / GitHub 経由ソース利用 (`private: true`) | GitHub 経由クレート利用 |
| **リリースノート生成**           | なし                                             | CI 内で `git log` + `bun -e` により自動分類                            | CI 内で `git log` + `bun -e` により自動分類                                | —                                                  | —                       |
| **アプリ内チェンジログ**         | —                                                | `vite.config.js` でビルド時に `git log` から生成（タグ単位グループ化） | `vite.config.ts` でビルド時に `git log` から生成（フラット配列）           | —                                                  | —                       |
| **Tauri Updater / 署名**         | —                                                | 有効 (`pubkey` 設定済 / CI で `TAURI_SIGNING_PRIVATE_KEY` 署名)        | 有効 (`pubkey` 設定済 / CI で `TAURI_SIGNING_PRIVATE_KEY` 署名)            | —                                                  | —                       |
| **`AGENTS.md`**                  | **なし**                                         | **あり**                                                               | **なし**                                                                   | **あり**                                           | **なし**                |
| **`README/CODING_STANDARDS.md`** | **あり**                                         | **あり**                                                               | **あり**                                                                   | **あり**                                           | **なし**                |

---

## 2. プロジェクト別の現状サマリー・注意点

### 2-1. `machirun`

- **役割・構成**: Web ポータル（乗客向け案内・マップ・`Machirun Driver` 配布ページ）。Cloudflare Pages（`wrangler.toml` + `deploy.yml`）へ `prime` ブランチ push ごとに継続デプロイされる。
- **特徴・注意点**:
  - `tsconfig.json` や `bun run check`（`svelte-check --tsgo` + `bun check`）が `machirun-driver` とほぼ完全に一致している。
  - `AGENTS.md` がプロジェクト直下に存在しない（ルート `x:\DEV\AGENTS.md` のみ）。

### 2-2. `machirun-beluga`

- **役割・構成**: 調査員向けコンパニオンアプリ。5プロジェクトの中で唯一 **SvelteKit (`adapter-static`)** を採用しており、`vite.config.js` や `tsconfig.json` の構成が他と異なる。
- **特徴・注意点**:
  - **内部依存のピン留めなし**: `package.json` で `"@ankred/toolkit-mapu": "github:Ank-red/toolkit-mapu"`、`src-tauri/Cargo.toml` で `vr-overlay = { git = "https://github.com/Ank-red/vr-overlay.git" }` とブランチ/タグ未固定で参照しており、`bun.lock` / `Cargo.lock` 更新タイミング次第で意図せず破壊的変更を取り込むリスクがある。
  - **検証・設定の差異**: `bun run check` に `--tsgo` と `bun check` が含まれておらず、`vite.config.js` のみ `.ts` ではなく `.js` になっている。また `package.json` に `tauri:dev` がなく（`README.md` は `bun run tauri dev` を案内）、`Cargo.toml` の `rust-version` も未設定。
  - **CI の `workflow_dispatch` 時の挙動**: `release.yml` の `finalize-release` ジョブに `if: startsWith(github.ref, 'refs/tags/v')` が付いているため、手動実行 (`workflow_dispatch`) 時はドラフトが自動公開されない（`machirun-driver` 側は手動入力 `version_tag` でも公開まで進む）。

### 2-3. `machirun-driver`

- **役割・構成**: バス運転手向けデスクトップアプリ。FFmpeg サイドカー取得（`bunScript/fetchffmpeg.ts`）や旧 `machirun` リポジトリからの移行措置（`hooks.nsh` / `buildMigrationManifest.ts`）を持つ。
- **特徴・注意点**:
  - **`bunScript/release.ts` のバグ疑い**: `computeNextVersion()` において、`pre` 版（例: `1.3.1-pre.1`）に対して `major` または `minor` を実行した場合、`v.preTag` があると `${v.major}.${v.minor}.${v.patch}` に戻ってしまう実装になっている（`machirun-beluga` の `release.ts` では `major` / `minor` は正しくインクリメントされる）。
  - **`AGENTS.md` 不在**: `README/CODING_STANDARDS.md` はあるが、プロジェクト固有の `AGENTS.md` が未配置。
  - **`tauri:build` の仕様**: ローカル用 `tauri:build` が `--bundles nsis --config '{"bundle":{"createUpdaterArtifacts":false}}'` 固定となっており、Beluga の `tauri build` と挙動が異なる。

### 2-4. `toolkit-mapu`

- **役割・構成**: Bun + TypeScript の CLI 兼ライブラリ（`exports` で 13 サブパスを公開）。`private: true` かつビルドレスで `.ts` ファイルをそのまま公開・実行している。
- **特徴・注意点**:
  - **CI 不在**: `.github/workflows/` がなく、`bun run check`（`bun check && bun fmt`）や `bun test` の自動実行が行われていない。Beluga が GitHub 経由で直接参照しているため、型エラーやテスト不備がそのまま Beluga ビルドに波及する恐れがある。
  - **TypeScript 依存の定義**: `typescript ^7.0.2` が `peerDependencies` にのみ置かれており、`devDependencies` に存在しない（単体で `bun install` した環境や `tsc` 併用時に差異が出やすい）。
  - **`bun run check` の挙動差**: 他プロジェクトと異なり `bun fmt`（書き込みフォーマット）を含んでいる。

### 2-5. `vr-overlay`

- **役割・構成**: Pure Rust の OpenVR オーバーレイクレート。`build.rs` で同梱フォント（`assets/fonts/NotoSansJP-Medium.woff2`）を自動検出し、`libloading` により CMake 不要でビルドできる設計。
- **特徴・注意点**:
  - **CI / ドキュメント / スクリプト不在**: `.github/workflows/`、`AGENTS.md`、`README/CODING_STANDARDS.md` のいずれも存在しない。`cargo fmt --check` / `cargo clippy` / `cargo test` が CI で保証されておらず、Beluga の `verify` 時に初めてコンパイル検証される状態になっている。
  - **バージョン運用**: `0.1.0` のままタグ運用が明文化されておらず、利用側（Beluga）も `git` のデフォルトブランチを直接参照している。

---

## 3. 統一・改善の提案（どこをどう統一すると運用が楽になるか）

運用負荷・事故防止のインパクトが大きい順に **優先度：高 / 中 / 低** で整理しました。

### 【優先度：高】リリース事故・壊れやすさを防ぐ統一

1. **内部依存リポジトリのタグ／バージョン固定（`toolkit-mapu`・`vr-overlay` → `machirun-beluga`）**
   - **現状の課題**: `machirun-beluga` が `toolkit-mapu` と `vr-overlay` をブランチ先端（無指定の Git URL）で参照しているため、ライブラリ側の作業コミットが意図せず Beluga のビルドやロックファイル更新に混入するリスクがあります。
   - **提案**: `toolkit-mapu` と `vr-overlay` でもセマンティックバージョンの Git タグ（`v1.0.2`, `v0.1.0` 等）を切る運用にし、Beluga 側の `package.json` (`#v1.0.2`) および `Cargo.toml` (`tag = "v0.1.0"`) で明示的にタグ指定する形にすると、再現性と切り戻しが格段に安定します。

2. **ライブラリ側（`toolkit-mapu`・`vr-overlay`）への最小限の CI 導入**
   - **現状の課題**: アプリ側（`machirun` / `beluga` / `driver`）には CI がある一方、共通ライブラリ側には CI がありません。
   - **提案**: `push` / `pull_request` 時に以下だけを実行する軽量な `.github/workflows/ci.yml` を追加すると、アプリ側のリリース時に初めてエラーに気づく手戻りを防げます。
     - `toolkit-mapu`: `bun install` → `bun check` → `bun fmt --check`（または `bun run check`）→ `bun test`
     - `vr-overlay`: `cargo fmt --check` → `cargo clippy -- -D warnings` → `cargo test`

3. **`bunScript/release.ts` の共通化と `machirun-driver` の不具合修正**
   - **現状の課題**: `machirun-beluga` と `machirun-driver` にほぼ同一の `bunScript/release.ts`（約 280 行）がコピペされており、すでに以下のドリフトが発生しています。
     - `machirun-driver` の `computeNextVersion()` で `pre` 版からの `major` / `minor` バンプがバージョンを下げてしまうバグ
     - `runPreflightChecks()` の構成差（`build:bridge` の有無、`cargo test` 実行有無）
   - **提案**:
     - まずは `machirun-driver` の `major`/`minor` 計算ロジックを `machirun-beluga` 側と揃えて修正する。
     - 可能であればバージョン計算・Git 操作・`Cargo.toml`/`tauri.conf.json` 更新などのコア処理を共通化（あるいはテンプレート化して設定オブジェクトだけ差し替える構成）し、`toolkit-mapu` や `vr-overlay` にも簡易版（タグ打ち＋事前チェック）を横展開できるようにするとリリース作業が完全に同じ手順になります。

4. **Tauri アプリの `.github/workflows/release.yml` の差分解消**
   - **現状の課題**: `beluga` と `driver` の `release.yml` は構成が酷似していますが、リリースノート生成の `bun -e` スクリプトや `workflow_dispatch` の入力仕様（`prerelease` bool vs `version_tag` string）、`finalize-release` の条件（`driver` は手動実行でも公開、`beluga` はタグ push のみ公開）に微妙なズレがあります。
   - **提案**: 両リポジトリで同じ `workflow_dispatch` 仕様・同じリリースノート生成スクリプト（あるいは `.github/scripts/release-notes.ts` 等への外出し）に揃えることで、片方だけ直してもう片方を忘れる保守コストをなくせます。

---

### 【優先度：中】日々の開発体験・チェック手順の統一

5. **NPM / Bun スクリプト命名と検証コマンド（`check` / `tauri:*` / `update`）の統一**
   - **現状の課題**: リポジトリごとにコマンド名が微妙に異なります。
     - Tauri 起動: `beluga` は `bun run tauri dev`、`driver` は `bun run tauri:dev`
     - 型・構文チェック: `machirun` / `driver` は `svelte-check --tsgo` + `bun check`、`beluga` は `svelte-check` のみ、`toolkit-mapu` は `bun check && bun fmt`（フォーマット書き換え込み）
     - 依存更新: `machirun` / `driver` に `update` スクリプトあり、`beluga` / `toolkit-mapu` にはなし
   - **提案**: 全 TS/Bun 系リポジトリで以下の規約に揃えると迷いがなくなります。
     - `bun run check`: 常に **読み取り専用の検証**（型チェック＋Lint/フォーマット確認。書き込みを行う場合は `fmt` を別スクリプトに分離）
     - `bun run tauri:dev` / `bun run tauri:build`: Tauri プロジェクト共通のコマンド名に統一
     - `bun run update`: 各プロジェクトの依存一括更新コマンドとして統一

6. **Svelte / Vite / TypeScript / Rust ツールチェーン設定の揃い目整理**
   - **現状の課題**:
     - `vite.config`: `machirun` / `driver` は `.ts`、`beluga` のみ `.js`
     - `tsconfig.json`: `machirun` / `driver` は `@typescript/native` (`--tsgo`) + `noUnusedLocals/Parameters` + `erasableSyntaxOnly` 有効だが、`beluga` は未設定
     - `Cargo.toml`: `driver` のみ `rust-version = "1.90"` を明記（`beluga` / `vr-overlay` は未記載）
     - `vite.config` 内の `git log` チェンジログ生成ロジックが `beluga` と `driver` で別実装
   - **提案**:
     - `beluga` の `vite.config.js` を `vite.config.ts` に統一し、`check` に `bun check` や `noUnused*` 等の厳格度を合わせる（SvelteKit 特有の `.svelte-kit/tsconfig.json` 継承は維持しつつ、`compilerOptions` のチェック基準を揃える）。
     - `beluga` と `vr-overlay` の `Cargo.toml` にも `rust-version = "1.90"` を明記し、`edition = "2024"` に必要な MSRV をエコシステム全体で揃える。

---

### 【優先度：低】ドキュメント・AI エージェント運用の統一

7. **`AGENTS.md` と `README/CODING_STANDARDS.md` の配置統一**
   - **現状の課題**: `machirun-beluga` と `toolkit-mapu` には詳細な `AGENTS.md` がある一方、`machirun`・`machirun-driver`・`vr-overlay` には直下の `AGENTS.md` がありません（`vr-overlay` は `CODING_STANDARDS.md` もなし）。
   - **提案**: 全 5 リポジトリ直下に共通フォーマットの `AGENTS.md`（1. 概要 / 2. 設計原則 / 3. 検証ゲート / 4. コミット規約 / 5. 開発スタイル）を配置すると、マルチルート環境でどのリポジトリを開いても同じ基準でチェック・実装・コミットできるようになります。

8. **`bunScript/context.ts` の仕様統一（サイズ上限・除外ルール）**
   - **現状の課題**: `machirun` / `beluga` / `driver` / `toolkit-mapu` の 4 リポジトリにほぼ同じ `context.ts` が配置されていますが、`toolkit-mapu` のみ `MAX_FILE_SIZE_BYTES = 256KB` ガードや `cwd(ROOT_DIR)` 指定など改善版が入っており、他 3 つ（特に `machirun` / `driver`）は古いままです。
   - **提案**: `toolkit-mapu` 版をベースに（サイズ上限・`cwd(ROOT_DIR)`・`\r?\n` 分割対応）他 3 リポジトリも更新しておくと、巨大ファイル誤混入や実行ディレクトリずれによる事故を防げます。

---

## 4. 次のアクション候補（優先実装ロードマップ）

1. **即効性の高い修正**: `machirun-driver/bunScript/release.ts` の `computeNextVersion`（`pre` からの `major`/`minor` 挙動）を修正する。
2. **ライブラリ CI & タグ運用**: `toolkit-mapu` と `vr-overlay` に `.github/workflows/ci.yml` を追加し、タグベースのバージョン参照を `machirun-beluga` に導入する。
3. **テンプレート標準化**: `AGENTS.md`、`bunScript/context.ts`、Tauri 用 `.github/workflows/release.yml`、および `package.json` スクリプト名（`check`, `tauri:dev`, `update`）の共通ガイドラインを `machirun`（コア仕様リポジトリ）側に定義する。
