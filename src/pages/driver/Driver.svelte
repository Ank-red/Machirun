<script lang="ts">
  // --- Imports ---

  import { getCurrentWindow } from "@tauri-apps/api/window";
  import { onMount, type Snippet } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import Dropdown from "../../components/Dropdown.svelte";
  import Header from "../../components/Header.svelte";
  import { ArchiveService } from "../../core/archive";
  import { LcdSyncService } from "../../core/lcdSync";
  import {
    DriverState,
    type DriverViewMode,
  } from "../../states/driverState.svelte";
  import EditorView from "../../views/Editor.svelte";
  import InfoView from "../../views/Info.svelte";
  import StarfView from "../../views/Starf.svelte";

  // --- Constants & State ---

  /** 3カラム常時表示のブレークポイント判定 */
  const isWide = new MediaQuery("(min-width: 1441px)");

  /** アプリケーション状態 */
  const driver = new DriverState();

  /** 機能選択ドロップダウンの選択肢 */
  const viewOptions: { value: DriverViewMode; label: string }[] = [
    { value: "driver", label: "車載器" },
    { value: "editor", label: "停留所エディタ" },
    { value: "info", label: "ソフトウェア情報" },
  ];

  // --- Editor Pane State ---

  let editorLeftPane = $state<Snippet | null>(null);
  let editorRightPane = $state<Snippet | null>(null);
  let editorLeftOpen = $state(false);
  let editorRightOpen = $state(false);

  // --- Effects & Lifecycle ---

  $effect(() => {
    LcdSyncService.registerImageBlobs(driver.imageBlobs);
  });

  $effect(() => {
    LcdSyncService.registerAudioBlobs(driver.audioBlobs);
  });

  $effect(() => {
    if (driver.currentView !== "driver") return;
    const group = driver.preset.lcdGroups[driver.activeLcdGroupNo];
    if (!group || group.slides.length <= 1) return;

    const slide = group.slides[driver.activeLcdSlideIdx];
    const durationMs = Math.max(1, slide?.durationSec ?? 5) * 1000;

    const timer = setTimeout(() => {
      const nextIdx = driver.activeLcdSlideIdx + 1;
      if (nextIdx < group.slides.length) {
        driver.activeLcdSlideIdx = nextIdx;
      } else if (group.loop) {
        driver.activeLcdSlideIdx = 0;
      }
    }, durationMs);

    return () => clearTimeout(timer);
  });

  $effect(() => {
    if (driver.currentView !== "driver") return;
    driver.syncLcdState();
  });

  $effect(() => {
    ArchiveService.syncUnsavedState(driver.isDirty);
  });

  onMount(() => driver.mount());
</script>

{#if driver.currentView === "editor" && driver.activeItem}
  {#if isWide.current}
    <nav
      class="left drawer top-align left-align scroll editor-pane padding surface-container"
    >
      <div class="pane-inner">{@render editorLeftPane?.()}</div>
    </nav>
    <nav
      class="right drawer top-align left-align scroll editor-pane padding surface-container"
    >
      <div class="pane-inner">{@render editorRightPane?.()}</div>
    </nav>
  {:else}
    <div
      class="overlay"
      class:active={editorLeftOpen || editorRightOpen}
      role="presentation"
      onclick={() => {
        editorLeftOpen = false;
        editorRightOpen = false;
      }}
    ></div>
    <dialog
      class="left scroll editor-pane surface-container"
      class:active={editorLeftOpen}
    >
      {@render editorLeftPane?.()}
    </dialog>
    <dialog
      class="right scroll editor-pane surface-container"
      class:active={editorRightOpen}
    >
      {@render editorRightPane?.()}
    </dialog>
  {/if}
{/if}

<Header
  title="Machirun"
  titleBarMenu={{
    ファイル: [
      { ":note_add: 新規": () => driver.handleCreateNewPreset() },
      { "---": () => {} },
      { ":folder_open: 追加読込": () => driver.handleOpenNativeFiles(false) },
      { ":save: 保存": () => driver.handleSaveActivePreset(false) },
      {
        ":save_as: 名前を付けて保存": () => driver.handleSaveActivePreset(true),
      },
      { "---": () => {} },
      { ":close: 終了": () => getCurrentWindow().close() },
    ],
    ヘルプ: [
      { ":info: Machirunについて": () => driver.handleViewChange("info") },
    ],
  }}
>
  <Dropdown
    value={driver.currentView}
    onchange={(v) => driver.handleViewChange(v)}
    options={viewOptions}
  />
  <div class="max" data-tauri-drag-region></div>

  {#if driver.availableUpdate}
    <button
      type="button"
      class="primary small"
      disabled={driver.isUpdating}
      onclick={() => driver.handleApplyUpdate()}
      title={`最新バージョン v${driver.availableUpdate.version} が利用可能です`}
    >
      <i>system_update_alt</i>
      <span>
        {driver.isUpdating
          ? `更新中 (${driver.updateProgress}%)`
          : `v${driver.availableUpdate.version} に更新`}
      </span>
    </button>
  {/if}
  {#if driver.activeTrips.length > 0 && driver.currentView === "driver"}
    <Dropdown
      bind:value={driver.selectedTripIdx}
      onchange={() => driver.applyStepAt(-1, false)}
      options={driver.activeTrips.map((trip, idx) => ({
        value: idx,
        label: `${trip.trainNumber}便 (${trip.operationNumber}) ${trip.destination}行`,
      }))}
    />
  {/if}
  {#if driver.loadedPresets.length > 0}
    <Dropdown
      value={driver.activePresetId}
      options={driver.loadedPresets.map((p) => ({
        value: p.id,
        label: p.fileName,
      }))}
      onchange={(id) => driver.handlePresetChange(id)}
    />
  {/if}
  <button
    type="button"
    class={driver.streamStatus.isStreaming ? "error small" : "primary small"}
    disabled={driver.isTogglingStream || !driver.streamStatus.ffmpegAvailable}
    onclick={() => driver.handleToggleStream()}
    title={driver.streamStatus.ffmpegAvailable
      ? driver.streamStatus.isStreaming
        ? "直接配信を停止"
        : "VRChat向けに直接配信を開始"
      : "FFmpegが見つかりません"}
  >
    <i>{driver.streamStatus.isStreaming ? "stop_circle" : "sensors"}</i>
    <span>{driver.streamStatus.isStreaming ? "配信停止" : "配信開始"}</span>
  </button>
  <button
    type="button"
    class="border circle"
    onclick={() => driver.handleCopyWatchUrl()}
    title="VRChat動画プレイヤー用の視聴URLをコピー"
  >
    <i>link</i>
  </button>
  <button
    type="button"
    class="border circle"
    onclick={() => driver.toggleMute()}
    title={driver.isMuted ? "ミュート解除" : "ミュート"}
  >
    <i>{driver.isMuted ? "volume_off" : "volume_up"}</i>
  </button>
</Header>

<main class="responsive">
  {#if driver.currentView === "driver"}
    <StarfView
      isLoading={driver.isLoadingPresets}
      hasLoadedPresets={driver.loadedPresets.length > 0}
      currentTrip={driver.currentTrip}
      currentStop={driver.currentStop}
      currentStopIdx={driver.currentStopIdx}
      currentActionIdx={driver.currentActionIdx}
      actions={driver.effectiveActions}
      now={driver.now}
      onadvance={() => driver.advanceStep()}
      onretreat={() => driver.retreatStep()}
    />
  {:else if driver.currentView === "editor"}
    {#if driver.isLoadingPresets}
      <article class="border round large-padding center-align">
        <progress class="circle large"></progress>
        <h6 class="top-margin">プリセットファイルを読み込み中...</h6>
      </article>
    {:else if driver.activeItem}
      <EditorView
        bind:leftPane={editorLeftPane}
        bind:rightPane={editorRightPane}
        bind:leftOpen={editorLeftOpen}
        bind:rightOpen={editorRightOpen}
        bind:preset={driver.activeItem.preset}
        bind:timetableCsv={driver.activeItem.timetableCsv}
        bind:imageBlobs={driver.activeItem.imageBlobs}
        bind:imageUrls={driver.activeItem.imageUrls}
        bind:audioBlobs={driver.activeItem.audioBlobs}
        bind:audioUrls={driver.activeItem.audioUrls}
        isWide={isWide.current}
        isMuted={driver.isMuted}
      />
    {:else}
      <article class="border round large-padding center-align">
        <p>
          編集する mchrn
          プリセットが読み込まれていません。タイトルバーの「ファイル」からファイルを追加するか、新規作成してください。
        </p>
        <nav class="center-align">
          <button
            type="button"
            class="primary"
            onclick={() => driver.handleCreateNewPreset()}
          >
            <i>add</i>
            <span>新規プリセットを作成</span>
          </button>
        </nav>
      </article>
    {/if}
  {:else if driver.currentView === "info"}
    <InfoView
      bind:availableUpdate={driver.availableUpdate}
      bind:streamSettings={driver.streamSettings}
      streamStatus={driver.streamStatus}
      isTogglingStream={driver.isTogglingStream}
      ontogglestream={() => driver.handleToggleStream()}
      onsavestreamsettings={() => driver.handleSaveStreamSettings()}
      onupdate={() => driver.handleApplyUpdate()}
      isUpdating={driver.isUpdating}
      updateProgress={driver.updateProgress}
    />
  {/if}

  {#if driver.missingFilesNotice}
    <div class="snackbar active">
      <i>info</i>
      <div class="max">{driver.missingFilesNotice}</div>
    </div>
  {/if}
</main>

<style>
  .editor-pane {
    inline-size: 20rem;
  }

  .pane-inner {
    inline-size: 100%;
  }
</style>
