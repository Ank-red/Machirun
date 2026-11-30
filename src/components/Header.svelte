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
<header class="fixed transparent responsive" data-tauri-drag-region>
  <nav class="toolbar elevate padding margin" data-tauri-drag-region>
    <span class="large-text bold left-margin title-switch" data-tauri-drag-region>
      <span>{title}</span>
    </span>

    {#if children}
      {@render children()}
    {/if}

    {#if IS_TAURI}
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
    {/if}
  </nav>
</header>

<style>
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
    margin-left: 0.25rem;
  }

  .close-btn:hover {
    background-color: var(--error);
    color: var(--on-error);
  }
</style>
