<script lang="ts">
  import type { Snippet } from "svelte";
  import type { WebNavPage } from "../core/types";

  let {
    title = "Machirun",
    activePage = "passenger",
    children,
  }: {
    title?: string;
    activePage?: WebNavPage;
    children?: Snippet;
  } = $props();
</script>

<!-- Web版 共通アプリケーションヘッダー -->
<header class="fixed transparent app-header">
  <nav class="responsive toolbar elevate padding app-toolbar">
    <a class="large-text bold left-margin title-link" href="/">
      <i>directions_bus</i>
      <span>{title}</span>
    </a>

    <div class="max"></div>

    <div class="nav-links">
      <a
        class="button transparent round small"
        class:fill={activePage === "passenger"}
        href="/"
      >
        <i>departure_board</i>
        <span>運行位置案内</span>
      </a>
      <a
        class="button transparent round small"
        class:fill={activePage === "map"}
        href="/map/"
      >
        <i>map</i>
        <span>マップ</span>
      </a>
      <a
        class="button transparent round small"
        class:fill={activePage === "download"}
        href="/download/"
      >
        <i>download</i>
        <span>ダウンロード</span>
      </a>
    </div>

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
    padding: 0.5rem 0.75rem 0;
  }

  .app-toolbar {
    align-self: center;
    gap: 0.5rem;
    max-inline-size: 75rem;
    width: 100%;
  }

  .title-link {
    align-items: center;
    color: inherit;
    display: inline-flex;
    gap: 0.45rem;
    text-decoration: none;
    user-select: none;
  }

  .title-link:hover {
    opacity: 0.85;
  }

  .nav-links {
    align-items: center;
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
</style>
