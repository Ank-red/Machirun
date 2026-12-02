<script lang="ts">
  // --- Imports ---

  import { getCurrentWindow } from "@tauri-apps/api/window";
  import type { Snippet } from "svelte";
  import { IS_TAURI } from "../core/lcdSync";

  // --- Types ---

  type MenuAction = CallableFunction | Record<string, CallableFunction>;
  type MenuEntry = Record<string, MenuAction>;

  // --- Props ---

  let {
    title = "Machirun",
    titleBarMenu = {
      ファイル: [
        { ":note_add: 新規": () => {} },
        { "---": () => {} },
        { ":folder_open: 開く": () => {} },
        { ":save: 保存": () => {} },
        { ":save_as: 名前を付けて保存": () => {} },
        { "---": () => {} },
        { ":close: 閉じる": () => {} },
      ],
    },
    children,
  }: {
    title?: string;
    titleBarMenu?: Record<string, MenuEntry[]>;
    children?: Snippet;
  } = $props();

  // --- State ---

  /** 現在開いているトップレベルメニュー名 */
  let openMenuName = $state<string | null>(null);

  // --- Window Controls ---

  const appWindow = IS_TAURI ? getCurrentWindow() : null;

  function startDrag(e: MouseEvent): void {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button, menu, .menubar")) return;
    openMenuName = null;
    appWindow?.startDragging();
  }

  function minimizeWindow(): void {
    appWindow?.minimize();
  }

  function toggleMaximizeWindow(): void {
    appWindow?.toggleMaximize();
  }

  function closeWindow(): void {
    appWindow?.close();
  }

  // --- Menu Helpers ---

  /**
   * ":icon_name: ラベル" 形式のキーからアイコン名と表示テキストを分解する
   */
  function parseMenuLabel(raw: string): { icon: string | null; label: string } {
    const match = raw.match(/^:([a-z0-9_]+):\s*(.*)$/i);
    if (match) {
      return { icon: match[1], label: match[2] };
    }
    return { icon: null, label: raw };
  }

  function isSeparator(raw: string): boolean {
    return raw.trim() === "---";
  }

  function isSubmenu(
    action: MenuAction,
  ): action is Record<string, CallableFunction> {
    return typeof action === "object" && action !== null;
  }

  function runAction(action: CallableFunction): void {
    openMenuName = null;
    action();
  }

  function handleWindowClick(e: MouseEvent): void {
    if (openMenuName && !(e.target as HTMLElement).closest(".menubar")) {
      openMenuName = null;
    }
  }
</script>

<svelte:window onclick={handleWindowClick} />

<!-- 共通アプリケーションヘッダー -->
<header class="fixed transparent app-header">
  <!-- 1段目: ウィンドウタイトルバー -->
  {#if IS_TAURI}
    <div class="titlebar" data-tauri-drag-region onmousedown={startDrag}>
      <!-- 左側: メニューバー -->
      <div class="menubar">
        {#each Object.entries(titleBarMenu) as [menuName, entries] (menuName)}
          {@const isOpen = openMenuName === menuName}
          <div class="menu-trigger">
            <button
              type="button"
              class="surface small menu-root-btn"
              class:fill={isOpen}
              onclick={() => (openMenuName = isOpen ? null : menuName)}
              onmouseenter={() => {
                if (openMenuName) openMenuName = menuName;
              }}
            >
              <span>{menuName}</span>
            </button>

            <menu class="no-wrap" class:active={isOpen}>
              {#each entries as entry, idx (`${menuName}-${idx}`)}
                {#each Object.entries(entry) as [rawKey, action] (rawKey)}
                  {#if isSeparator(rawKey)}
                    <li class="menu-divider"><hr /></li>
                  {:else}
                    {@const parsed = parseMenuLabel(rawKey)}
                    {#if isSubmenu(action)}
                      <li class="submenu-item">
                        <span class="menu-icon-slot">
                          {#if parsed.icon}<i>{parsed.icon}</i>{/if}
                        </span>
                        <span class="max">{parsed.label}</span>
                        <i>chevron_right</i>

                        <menu class="no-wrap submenu-panel">
                          {#each Object.entries(action) as [subKey, subFn] (subKey)}
                            {#if isSeparator(subKey)}
                              <li class="menu-divider"><hr /></li>
                            {:else}
                              {@const subParsed = parseMenuLabel(subKey)}
                              <li onclick={() => runAction(subFn)}>
                                <span class="menu-icon-slot">
                                  {#if subParsed.icon}<i>{subParsed.icon}</i
                                    >{/if}
                                </span>
                                <span>{subParsed.label}</span>
                              </li>
                            {/if}
                          {/each}
                        </menu>
                      </li>
                    {:else}
                      <li onclick={() => runAction(action)}>
                        <span class="menu-icon-slot">
                          {#if parsed.icon}<i>{parsed.icon}</i>{/if}
                        </span>
                        <span>{parsed.label}</span>
                      </li>
                    {/if}
                  {/if}
                {/each}
              {/each}
            </menu>
          </div>
        {/each}
      </div>

      <!-- 右側: ウィンドウ操作 -->
      <div class="window-controls">
        <button
          type="button"
          class="circle transparent small"
          onclick={minimizeWindow}
          title="最小化"
        >
          <i>minimize</i>
        </button>
        <button
          type="button"
          class="circle transparent small"
          onclick={toggleMaximizeWindow}
          title="最大化 / 元に戻す"
        >
          <i>crop_square</i>
        </button>
        <button
          type="button"
          class="circle transparent small close-btn"
          onclick={closeWindow}
          title="閉じる"
        >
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
    justify-content: space-between;
    display: flex;
    min-height: 2.25rem;
    padding: 0.2rem 0.5rem;
    width: 100%;
  }

  .menubar {
    align-items: center;
    display: inline-flex;
    gap: 0.15rem;
  }

  .menu-trigger {
    position: relative;
  }

  .menu-root-btn {
    border-radius: 0.5rem;
    font-size: 0.85rem;
    min-height: 1.85rem;
    padding: 0 0.65rem;
  }

  .menu-icon-slot {
    align-items: center;
    display: inline-flex;
    inline-size: 1.25rem;
    justify-content: center;
  }

  .menu-divider {
    padding: 0.25rem 0;
    pointer-events: none;
  }

  .menu-divider hr {
    margin: 0;
    opacity: 0.25;
  }

  .submenu-item {
    position: relative;
  }

  .submenu-panel {
    display: none;
    left: 100%;
    position: absolute;
    top: -0.25rem;
  }

  .submenu-item:hover > .submenu-panel {
    display: block;
    opacity: 1;
    pointer-events: auto;
    transform: none;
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
