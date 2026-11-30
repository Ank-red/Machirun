<script lang="ts">
  // --- Imports ---

  import { getCurrentWindow } from "@tauri-apps/api/window";
  import type { Snippet } from "svelte";
  import { IS_TAURI } from "../core/lcdSync";

  // --- Props ---

  let {
    title = "Machirun",
    children,
  }: {
    title?: string;
    children?: Snippet;
  } = $props();

  // --- Window Controls ---

  const appWindow = IS_TAURI ? getCurrentWindow() : null;

  function minimizeWindow(): void {
    appWindow?.minimize();
  }

  function toggleMaximizeWindow(): void {
    appWindow?.toggleMaximize();
  }

  function closeWindow(): void {
    appWindow?.close();
  }
</script>

<!-- 共通アプリケーションヘッダー -->
<header class="fixed transparent app-header">
  <!-- 1段目: ウィンドウタイトルバー -->
  {#if IS_TAURI}
    <div class="titlebar padding" data-tauri-drag-region>
      <span class="max"></span>
      <div class="window-controls">
        <button type="button" class="circle transparent small" onclick={minimizeWindow} title="最小化">
          <i>minimize</i>
        </button>
        <button type="button" class="circle transparent small" onclick={toggleMaximizeWindow} title="最大化 / 元に戻す">
          <i>crop_square</i>
        </button>
        <button type="button" class="circle transparent small close-btn" onclick={closeWindow} title="閉じる">
          <i>close</i>
        </button>
      </div>
    </div>
  {/if}

  <!-- 2段目: トップナビゲーション -->
  <nav class="responsive toolbar elevate padding app-toolbar">
    <span class="large-text bold left-margin title-switch">
      <span>{title}</span>
    </span>

    {#if children}
      {@render children()}
    {/if}
  </nav>
</header>

<style>
  .app-header {
    align-items: center;
    block-size: auto;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0;
  }

  .titlebar {
    align-items: center;
    display: flex;
    justify-content: flex-end;
    width: 100%;
  }

  .app-toolbar {
    align-self: center;
    max-inline-size: 75rem;
    width: 100%;
  }

  .title-switch {
    align-items: center;
    cursor: pointer;
    display: inline-flex;
    gap: 0.4rem;
    user-select: none;
  }

  .title-switch:hover {
    opacity: 0.8;
  }

  .window-controls {
    align-items: center;
    display: inline-flex;
    gap: 0.15rem;
  }

  .close-btn:hover {
    background-color: var(--error);
    color: var(--on-error);
  }
</style>
