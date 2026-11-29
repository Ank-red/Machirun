<script lang="ts">
  // --- Imports ---

  import { onDestroy, type Snippet } from "svelte";
  import Dropdown from "../components/Dropdown.svelte";
  import EditorSettingsModal from "../components/EditorSettingsModal.svelte";
  import FileButton from "../components/FileButton.svelte";
  import LcdScreen from "../components/LcdScreen.svelte";
  import { ArchiveService } from "../core/archive";
  import { AudioPlayerService } from "../core/audioPlayer";
  import { PresetService } from "../core/preset";
  import { TimetableService } from "../core/timetable";
  import type { RoutePreset } from "../core/types";

  // --- Props ---

  let {
    preset = $bindable(),
    timetableCsv = $bindable(""),
    imageBlobs = $bindable({}),
    imageUrls = $bindable({}),
    audioBlobs = $bindable({}),
    audioUrls = $bindable({}),
    isMuted = false,
    isDirty = false,
    isWide = true,
    leftPane = $bindable<Snippet | null>(null),
    rightPane = $bindable<Snippet | null>(null),
    leftOpen = $bindable(false),
    rightOpen = $bindable(false),
    oncreate,
    onsave,
    onsaveas,
    onimport,
  }: {
    preset: RoutePreset;
    timetableCsv: string;
    imageBlobs: Record<string, Uint8Array>;
    imageUrls: Record<string, string>;
    audioBlobs: Record<string, Uint8Array>;
    audioUrls: Record<string, string>;
    isMuted?: boolean;
    isDirty?: boolean;
    isWide?: boolean;
    leftPane?: Snippet | null;
    rightPane?: Snippet | null;
    leftOpen?: boolean;
    rightOpen?: boolean;
    oncreate?: () => void;
    onsave?: () => void;
    onsaveas?: () => void;
    onimport?: () => void;
  } = $props();

  // --- Services & State ---

  /** エディタ試聴用の音声プレイヤー */
  const previewAudio = new AudioPlayerService();

  /** 選択中のステップインデックス */
  let selectedStepIndex = $state(0);

  /** プレビュー中のスライドインデックス */
  let selectedSlideIndex = $state(0);

  /** 詳細設定モーダルの開閉状態 */
  let settingsOpen = $state(false);

  /** 実行中のメディア変換件数 */
  let convertingCount = $state(0);

  /** プレビュー確認用に一時非表示へしているレイヤーキー集合 */
  let hiddenPreviewLayers = $state<Record<string, boolean>>({});

  // --- Derived ---

  /** メディア変換処理中フラグ */
  let isConverting = $derived(convertingCount > 0);

  /** CSVから抽出したマスター停留所一覧 */
  let masterStops = $derived(TimetableService.extractMasterStops(timetableCsv));

  /** 進行パターンと例外ステップから構築した全ステップ配列 */
  let effectiveActions = $derived(PresetService.buildEffectiveActions(preset, masterStops));

  /** 現在選択中のステップ */
  let currentStep = $derived(effectiveActions[selectedStepIndex] ?? null);

  /** 現在ステップ時点での停留所・LCDグループ・各レイヤー番号の解決結果 */
  let resolvedState = $derived(PresetService.resolveStateUpTo(preset, selectedStepIndex, Infinity, effectiveActions));

  /** 現在表示中のLCDグループ */
  let currentLcdGroup = $derived(preset.lcdGroups[resolvedState.lcdGroupNo]);

  /** 現在表示中のLCDスライド */
  let currentSlide = $derived(currentLcdGroup?.slides[selectedSlideIndex] ?? currentLcdGroup?.slides[0]);

  /** 一時非表示設定を反映したプレビュー用スライド */
  let previewSlide = $derived(
    currentSlide
      ? {
          ...currentSlide,
          visibleLayers: currentSlide.visibleLayers.filter((key) => !hiddenPreviewLayers[key]),
        }
      : undefined,
  );

  /** 登録済み画像のドロップダウン選択肢 */
  let imageOptions = $derived([
    { value: "", label: "（未設定 / 継承）" },
    ...Object.entries(preset.images).map(([id, asset]) => ({
      value: id,
      label: asset.originalName,
    })),
  ]);

  /** 登録済み音声・音声グループのドロップダウン選択肢 */
  let audioOptions = $derived([
    { value: "", label: "（未設定 / 継承）" },
    { value: "__NONE__", label: "（無音化）" },
    ...Object.entries(preset.audioGroups ?? {}).map(([no, grp]) => ({
      value: `group:${no}`,
      label: `[グループ #${no}] ${grp.name}`,
    })),
    ...Object.entries(preset.audios).map(([id, asset]) => ({
      value: id,
      label: asset.originalName,
    })),
  ]);

  /** 現在選択中ステップに対応する preset.actions 内の例外ステップ実体 */
  let currentExceptionAction = $derived.by(() => {
    if (!currentStep) return null;
    if (masterStops.length === 0) {
      return preset.actions[selectedStepIndex] ?? null;
    }
    if (currentStep.insertAfterStopIdx === undefined) return null;

    const targetPos = currentStep.insertAfterStopIdx;
    let occurrence = 0;
    for (let i = 0; i < selectedStepIndex; i++) {
      if (effectiveActions[i]?.insertAfterStopIdx === targetPos) {
        occurrence++;
      }
    }
    const candidates = preset.actions.filter((a) => a.insertAfterStopIdx === targetPos);
    return candidates[occurrence] ?? null;
  });

  /** LCDグループ選択用のドロップダウン選択肢 */
  let lcdGroupOptions = $derived([
    { value: "", label: "（既定 / 変更なし）" },
    ...Object.entries(preset.lcdGroups).map(([no, grp]) => ({
      value: no,
      label: `#${no} ${grp.name}`,
    })),
  ]);

  /** 現在ステップに対する明示的なLCDグループ指定値（未上書き時は空文字） */
  let currentStepLcdOverride = $derived.by(() => {
    if (!currentStep) return "";
    if (currentExceptionAction) {
      return currentExceptionAction.setLcdGroupNo !== undefined ? String(currentExceptionAction.setLcdGroupNo) : "";
    }
    if (currentStep.phaseId) {
      const override = preset.stopLcdOverrides?.[String(resolvedState.stopIndex)]?.[currentStep.phaseId];
      return override !== undefined ? String(override) : "";
    }
    return "";
  });

  // --- Effects & Lifecycle ---

  /** ミュート状態をプレビュープレイヤーへ反映 */
  $effect(() => {
    previewAudio.setMuted(isMuted);
  });

  /** ステップ数やスライド数が減った場合にインデックスを安全範囲へ丸める */
  $effect(() => {
    if (effectiveActions.length > 0 && selectedStepIndex >= effectiveActions.length) {
      selectedStepIndex = effectiveActions.length - 1;
    }
    const slideCount = currentLcdGroup?.slides.length ?? 0;
    if (slideCount > 0 && selectedSlideIndex >= slideCount) {
      selectedSlideIndex = 0;
    }
  });

  /** 左右ペインのSnippetを親（Driver.svelte）へ公開 */
  $effect(() => {
    leftPane = stepListPane;
    rightPane = inspectorPane;
    return () => {
      leftPane = null;
      rightPane = null;
    };
  });

  onDestroy(() => {
    previewAudio.stop();
  });

  // --- Navigation & Preview Handlers ---

  /**
   * 選択ステップを切り替え、スライド位置を先頭へ戻す
   * @param index 切り替え先のステップインデックス
   */
  function selectStep(index: number): void {
    if (index < 0 || index >= effectiveActions.length) return;
    selectedStepIndex = index;
    selectedSlideIndex = 0;
    leftOpen = false;
  }

  /**
   * 選択中ステップの音声を試聴再生する
   */
  function playCurrentStepAudio(): void {
    if (!currentStep) return;
    previewAudio.playStepAudios(
      preset,
      audioUrls,
      resolvedState.stopIndex,
      currentStep.playAudioSlots,
      currentStep.playAudioId,
    );
  }

  /**
   * プレビュー上の特定レイヤーの一時的な表示・非表示を切り替える
   * @param slotKey 対象レイヤースロットのキー
   */
  function togglePreviewLayer(slotKey: string): void {
    hiddenPreviewLayers[slotKey] = !hiddenPreviewLayers[slotKey];
  }

  /**
   * キーボード矢印キーでステップを前後移動する
   * @param e キーボードイベント
   */
  function handleKeydown(e: KeyboardEvent): void {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      if (selectedStepIndex < effectiveActions.length - 1) {
        e.preventDefault();
        selectStep(selectedStepIndex + 1);
      }
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      if (selectedStepIndex > 0) {
        e.preventDefault();
        selectStep(selectedStepIndex - 1);
      }
    } else if (e.key === "Escape") {
      leftOpen = false;
      rightOpen = false;
      settingsOpen = false;
    }
  }

  /**
   * 現在ステップのLCDグループ指定（通常ステップは停留所上書き、例外ステップは直接指定）を更新する
   * @param groupNoStr グループ番号文字列（空文字で解除）
   */
  function updateStepLcdGroup(groupNoStr: string): void {
    if (!currentStep) return;
    const nextNo = groupNoStr ? Number(groupNoStr) : undefined;

    if (currentExceptionAction) {
      currentExceptionAction.setLcdGroupNo = nextNo;
    } else if (currentStep.phaseId) {
      const stopKey = String(resolvedState.stopIndex);
      if (!preset.stopLcdOverrides) preset.stopLcdOverrides = {};
      if (nextNo === undefined) {
        delete preset.stopLcdOverrides[stopKey]?.[currentStep.phaseId];
        if (preset.stopLcdOverrides[stopKey] && Object.keys(preset.stopLcdOverrides[stopKey]).length === 0) {
          delete preset.stopLcdOverrides[stopKey];
        }
      } else {
        if (!preset.stopLcdOverrides[stopKey]) preset.stopLcdOverrides[stopKey] = {};
        preset.stopLcdOverrides[stopKey][currentStep.phaseId] = nextNo;
      }
    }
    selectedSlideIndex = 0;
  }

  /**
   * 現在のLCDグループに新規スライドを追加して選択する
   */
  function addSlideToCurrentGroup(): void {
    if (!currentLcdGroup) return;
    currentLcdGroup.slides.push({
      baseImageId: currentSlide?.baseImageId ?? "",
      durationSec: 8,
      visibleLayers: [...(currentSlide?.visibleLayers ?? [])],
    });
    selectedSlideIndex = currentLcdGroup.slides.length - 1;
  }

  /**
   * 選択中のスライドを現在のLCDグループから削除する（最低1枚は残す）
   */
  function removeCurrentSlide(): void {
    if (!currentLcdGroup || currentLcdGroup.slides.length <= 1) return;
    currentLcdGroup.slides.splice(selectedSlideIndex, 1);
    selectedSlideIndex = Math.max(0, selectedSlideIndex - 1);
    pruneUnusedImages();
  }

  /**
   * 任意の音声スロット配列または直接指定IDを試聴再生する（詳細設定モーダル用）
   * @param playAudioSlots 再生する音声スロットキー配列
   * @param directAudioId 直接指定の音声IDまたはグループID
   */
  function playPreviewAudio(playAudioSlots?: string[], directAudioId?: string): void {
    previewAudio.playStepAudios(preset, audioUrls, resolvedState.stopIndex, playAudioSlots, directAudioId);
  }

  // --- Asset Management Handlers ---

  /**
   * プリセット内でどこからも参照されなくなった画像アセットを自動削除する
   */
  function pruneUnusedImages(): void {
    const usedIds = PresetService.collectUsedImageIds(preset);
    let blobsChanged = false;
    let urlsChanged = false;
    const nextBlobs = { ...imageBlobs };
    const nextUrls = { ...imageUrls };

    for (const [hashId, asset] of Object.entries(preset.images)) {
      if (usedIds.has(hashId)) continue;
      delete preset.images[hashId];
      if (asset.fileName in nextBlobs) {
        delete nextBlobs[asset.fileName];
        blobsChanged = true;
      }
      if (hashId in nextUrls) {
        URL.revokeObjectURL(nextUrls[hashId]);
        delete nextUrls[hashId];
        urlsChanged = true;
      }
    }

    if (blobsChanged) imageBlobs = nextBlobs;
    if (urlsChanged) imageUrls = nextUrls;
  }

  /**
   * プリセット内でどこからも参照されなくなった音声アセットを自動削除する
   */
  function pruneUnusedAudios(): void {
    const usedIds = PresetService.collectUsedAudioIds(preset);
    let blobsChanged = false;
    let urlsChanged = false;
    const nextBlobs = { ...audioBlobs };
    const nextUrls = { ...audioUrls };

    for (const [hashId, asset] of Object.entries(preset.audios)) {
      if (usedIds.has(hashId)) continue;
      delete preset.audios[hashId];
      if (asset.fileName in nextBlobs) {
        delete nextBlobs[asset.fileName];
        blobsChanged = true;
      }
      if (hashId in nextUrls) {
        URL.revokeObjectURL(nextUrls[hashId]);
        delete nextUrls[hashId];
        urlsChanged = true;
      }
    }

    if (blobsChanged) audioBlobs = nextBlobs;
    if (urlsChanged) audioUrls = nextUrls;
  }

  /**
   * 画像ファイルをAVIF変換してプリセットへ登録し、発行されたhashIdを返す
   * @param file 入力画像ファイル
   * @returns 登録された画像のhashId（失敗時は null）
   */
  async function registerImageFile(file: File): Promise<string | null> {
    convertingCount++;
    try {
      const res = await ArchiveService.convertImageToAvif(file);
      preset.images[res.hashId] = res.asset;
      imageBlobs = { ...imageBlobs, [res.asset.fileName]: res.binary };
      imageUrls = { ...imageUrls, [res.hashId]: res.objectUrl };
      return res.hashId;
    } catch (err) {
      console.error("Image conversion failed:", err);
      return null;
    } finally {
      convertingCount = Math.max(0, convertingCount - 1);
    }
  }

  /**
   * 音声ファイルをOpus変換してプリセットへ登録し、発行されたhashIdを返す
   * @param file 入力音声ファイル
   * @returns 登録された音声のhashId（失敗時は null）
   */
  async function registerAudioFile(file: File): Promise<string | null> {
    convertingCount++;
    try {
      const res = await ArchiveService.convertAudioToOpus(file);
      preset.audios[res.hashId] = res.asset;
      audioBlobs = { ...audioBlobs, [res.asset.fileName]: res.binary };
      audioUrls = { ...audioUrls, [res.hashId]: res.objectUrl };
      return res.hashId;
    } catch (err) {
      console.error("Audio conversion failed:", err);
      return null;
    } finally {
      convertingCount = Math.max(0, convertingCount - 1);
    }
  }

  /**
   * 現在のスライドのベース画像を差し替える
   * @param files 選択またはドロップされたファイル一覧
   */
  async function replaceBaseImage(files: FileList | null): Promise<void> {
    const file = files?.[0];
    if (!file || !currentSlide) return;
    const hashId = await registerImageFile(file);
    if (!hashId) return;
    currentSlide.baseImageId = hashId;
    pruneUnusedImages();
  }

  /**
   * 指定レイヤースロットの現在インデックスの画像を差し替える
   * @param slotKey 対象レイヤースロットのキー
   * @param files 選択またはドロップされたファイル一覧
   */
  async function replaceLayerImage(slotKey: string, files: FileList | null): Promise<void> {
    const file = files?.[0];
    const slot = preset.layerSlots[slotKey];
    const itemIdx = currentSlide?.layerOverrides?.[slotKey] ?? resolvedState.layerIndices[slotKey];
    if (!file || !slot || typeof itemIdx !== "number") return;
    const hashId = await registerImageFile(file);
    if (!hashId) return;
    slot.items[String(itemIdx)] = hashId;
    pruneUnusedImages();
  }

  /**
   * 指定音声スロットの現在停留所の音声を差し替える
   * @param slotKey 対象音声スロットのキー
   * @param files 選択またはドロップされたファイル一覧
   */
  async function replaceSlotAudio(slotKey: string, files: FileList | null): Promise<void> {
    const file = files?.[0];
    const slot = preset.audioSlots[slotKey];
    if (!file || !slot) return;
    const hashId = await registerAudioFile(file);
    if (!hashId) return;
    if (slot.linkedToCsvStop === false) {
      slot.defaultItemId = hashId;
    } else {
      slot.items[String(resolvedState.stopIndex)] = hashId;
    }
    pruneUnusedAudios();
  }

  /**
   * 例外ステップの直接指定音声（playAudioId）を差し替える
   * @param files 選択またはドロップされたファイル一覧
   */
  async function replaceDirectAudio(files: FileList | null): Promise<void> {
    const file = files?.[0];
    if (!file || !currentExceptionAction) return;
    const hashId = await registerAudioFile(file);
    if (!hashId) return;
    currentExceptionAction.playAudioId = hashId;
    pruneUnusedAudios();
  }

  /**
   * 選択されたCSVファイルを時刻表データとして読み込む
   * @param files 選択されたファイル一覧
   */
  async function loadTimetableCsvFile(files: FileList): Promise<void> {
    const file = files[0];
    if (!file) return;
    timetableCsv = await file.text();
    selectedStepIndex = 0;
    selectedSlideIndex = 0;
  }

  /**
   * ドロップイベントからファイル一覧を取り出してコールバックへ渡す
   * @param e ドラッグイベント
   * @param handler ファイル処理ハンドラ
   */
  function handleFileDrop(e: DragEvent, handler: (files: FileList | null) => void): void {
    e.preventDefault();
    handler(e.dataTransfer?.files ?? null);
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- 左ペイン用 Snippet：進行ステップ一覧 -->
{#snippet stepListPane()}
  <div class="row">
    <h6 class="small max no-margin">進行ステップ</h6>
    {#if !isWide}
      <button
        type="button"
        class="circle transparent"
        aria-label="ステップ一覧を閉じる"
        onclick={() => (leftOpen = false)}
      >
        <i>close</i>
      </button>
    {/if}
  </div>

  <div class="small-space"></div>

  {#if effectiveActions.length === 0}
    <p class="small-text">詳細設定から時刻表CSVを読み込むとステップが表示されます。</p>
  {:else}
    <ul class="list no-space">
      {#each effectiveActions as step, i (`${step.stepNo}-${step.label}`)}
        <li>
          <a
            href="#step-{i}"
            class="row round small-padding"
            class:active={i === selectedStepIndex}
            onclick={(e) => {
              e.preventDefault();
              selectStep(i);
            }}
          >
            <span class="small-text">{i + 1}</span>
            <div class="max truncate">{step.label}</div>
          </a>
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}

<!-- 右ペイン用 Snippet：選択中ステップのインスペクタ -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- svelte-ignore a11y_label_has_associated_control -->
{#snippet inspectorPane()}
  <div class="row">
    <h6 class="small max no-margin">ステップ設定</h6>
    {#if !isWide}
      <button
        type="button"
        class="circle transparent"
        aria-label="設定パネルを閉じる"
        onclick={() => (rightOpen = false)}
      >
        <i>close</i>
      </button>
    {/if}
  </div>

  {#if !currentStep}
    <div class="small-space"></div>
    <p class="small-text">ステップを選択してください。</p>
  {:else}
    <div class="small-space"></div>

    <!-- LCDグループ / スライド / ベース画像 -->
    <article
      class="surface-container-low round small-padding"
      ondragover={(e) => e.preventDefault()}
      ondrop={(e) => handleFileDrop(e, replaceBaseImage)}
    >
      <div class="bold small-text">LCDグループ / スライド</div>
      <div class="small-space"></div>

      <Dropdown
        value={currentStepLcdOverride}
        options={lcdGroupOptions}
        label={`表示中: #${resolvedState.lcdGroupNo} ${currentLcdGroup?.name ?? ""}`}
        full={true}
        onchange={updateStepLcdGroup}
      />

      {#if currentLcdGroup}
        <div class="small-space"></div>
        <nav class="wrap">
          {#each currentLcdGroup.slides as _, sIdx (sIdx)}
            <button
              type="button"
              class="chip small round"
              class:fill={sIdx === selectedSlideIndex}
              onclick={() => (selectedSlideIndex = sIdx)}
            >
              スライド {sIdx + 1}
            </button>
          {/each}
          <button
            type="button"
            class="circle transparent small"
            title="スライドを追加"
            aria-label="スライドを追加"
            onclick={addSlideToCurrentGroup}
          >
            <i>add</i>
          </button>
          {#if currentLcdGroup.slides.length > 1}
            <button
              type="button"
              class="circle transparent small"
              title="このスライドを削除"
              aria-label="このスライドを削除"
              onclick={removeCurrentSlide}
            >
              <i>delete</i>
            </button>
          {/if}
        </nav>
      {/if}

      {#if currentSlide}
        <div class="small-space"></div>
        <div class="row">
          <Dropdown
            bind:value={currentSlide.baseImageId}
            options={imageOptions}
            label="ベース画像"
            full={true}
            onchange={pruneUnusedImages}
          />
          <FileButton
            label={currentSlide.baseImageId ? "差し替え" : "設定"}
            icon="add_photo_alternate"
            accept="image/*"
            disabled={isConverting}
            onselect={replaceBaseImage}
          />
        </div>

        <div class="small-space"></div>
        <div class="field label border small">
          <input type="number" min="1" max="300" bind:value={currentSlide.durationSec} />
          <label>表示秒数（秒）</label>
        </div>

        <!-- このスライドで重ねるレイヤーのON/OFF -->
        {#if Object.keys(preset.layerSlots).length > 0}
          <div class="small-text bold">重ねるレイヤー</div>
          <nav class="wrap">
            {#each Object.entries(preset.layerSlots) as [slotKey, slot] (slotKey)}
              {@const checked = currentSlide.visibleLayers.includes(slotKey)}
              <label class="checkbox">
                <input
                  type="checkbox"
                  {checked}
                  onchange={(e) => {
                    PresetService.toggleSlideLayer(currentSlide, slotKey, e.currentTarget.checked);
                  }}
                />
                <span class="small-text">{slot.name}</span>
              </label>
            {/each}
          </nav>
        {/if}
      {/if}
    </article>

    <div class="small-space"></div>

    <!-- 有効なレイヤー画像一覧 -->
    <article class="surface-container-low round small-padding">
      <div class="bold small-text">表示レイヤー（停留所 #{resolvedState.stopIndex + 1}）</div>
      <div class="small-space"></div>

      {#if (currentSlide?.visibleLayers ?? []).length === 0}
        <p class="small-text no-margin">表示レイヤーはありません。</p>
      {:else}
        {#each currentSlide?.visibleLayers ?? [] as slotKey (slotKey)}
          {@const slot = preset.layerSlots[slotKey]}
          {@const itemIdx = currentSlide?.layerOverrides?.[slotKey] ?? resolvedState.layerIndices[slotKey]}
          {@const idxKey = typeof itemIdx === "number" ? String(itemIdx) : ""}
          {@const directId = idxKey && slot ? (slot.items[idxKey] ?? "") : ""}
          {@const resolvedId = PresetService.resolveLayerImageHash(slot, itemIdx)}
          {@const isHidden = Boolean(hiddenPreviewLayers[slotKey])}

          {#if slot && idxKey}
            <div
              class="small-padding round"
              ondragover={(e) => e.preventDefault()}
              ondrop={(e) => handleFileDrop(e, (files) => replaceLayerImage(slotKey, files))}
            >
              <div class="row">
                <button
                  type="button"
                  class="circle transparent small"
                  title={isHidden ? "プレビューに表示" : "プレビューから一時非表示"}
                  aria-label={isHidden ? "プレビューに表示" : "プレビューから一時非表示"}
                  onclick={() => togglePreviewLayer(slotKey)}
                >
                  <i>{isHidden ? "visibility_off" : "visibility"}</i>
                </button>
                <Dropdown
                  value={directId}
                  options={imageOptions}
                  label={slot.name}
                  full={true}
                  onchange={(val) => {
                    slot.items[idxKey] = val;
                    pruneUnusedImages();
                  }}
                />
                <FileButton
                  label={directId ? "差し替え" : "設定"}
                  icon="add_photo_alternate"
                  accept="image/*"
                  disabled={isConverting}
                  onselect={(files) => replaceLayerImage(slotKey, files)}
                />
              </div>
              {#if !directId && resolvedId}
                <small class="truncate">↳ 継承中: {preset.images[resolvedId]?.originalName ?? resolvedId}</small>
              {/if}
            </div>
          {/if}
        {/each}
      {/if}
    </article>

    <div class="small-space"></div>

    <!-- 音声スロット -->
    <article class="surface-container-low round small-padding">
      <div class="bold small-text">音声スロット（停留所 #{resolvedState.stopIndex + 1}）</div>
      <div class="small-space"></div>

      {#if (currentStep.playAudioSlots ?? []).length === 0 && !currentExceptionAction}
        <p class="small-text no-margin">このステップの音声はありません。</p>
      {:else}
        {#each currentStep.playAudioSlots ?? [] as slotKey (slotKey)}
          {@const slot = preset.audioSlots[slotKey]}
          {@const stopKey = String(resolvedState.stopIndex)}
          {#if slot}
            {@const currentVal =
              slot.linkedToCsvStop === false ? (slot.defaultItemId ?? "") : (slot.items[stopKey] ?? "")}
            <div
              class="small-padding round"
              ondragover={(e) => e.preventDefault()}
              ondrop={(e) => handleFileDrop(e, (files) => replaceSlotAudio(slotKey, files))}
            >
              <div class="row">
                <Dropdown
                  value={currentVal}
                  options={audioOptions}
                  label={slot.name}
                  full={true}
                  onchange={(val) => {
                    if (slot.linkedToCsvStop === false) {
                      slot.defaultItemId = val;
                    } else {
                      slot.items[stopKey] = val;
                    }
                    pruneUnusedAudios();
                  }}
                />
                <FileButton
                  label={currentVal ? "差し替え" : "設定"}
                  icon="audio_file"
                  accept="audio/*"
                  disabled={isConverting}
                  onselect={(files) => replaceSlotAudio(slotKey, files)}
                />
              </div>
            </div>
          {/if}
        {/each}

        {#if currentExceptionAction}
          {@const directAudioVal = currentExceptionAction.playAudioId ?? ""}
          <div
            class="small-padding round"
            ondragover={(e) => e.preventDefault()}
            ondrop={(e) => handleFileDrop(e, replaceDirectAudio)}
          >
            <div class="row">
              <Dropdown
                value={directAudioVal}
                options={audioOptions}
                label="直接指定音声"
                full={true}
                onchange={(val) => {
                  currentExceptionAction.playAudioId = val && val !== "__NONE__" ? val : undefined;
                  pruneUnusedAudios();
                }}
              />
              <FileButton
                label={directAudioVal ? "差し替え" : "設定"}
                icon="audio_file"
                accept="audio/*"
                disabled={isConverting}
                onselect={replaceDirectAudio}
              />
            </div>
          </div>
        {/if}
      {/if}
    </article>
  {/if}
{/snippet}

<!-- 中央ペイン本体（Driver.svelte の <main class="responsive"> 内に展開） -->
<nav>
  {#if !isWide}
    <button
      type="button"
      class="chip round"
      onclick={() => {
        leftOpen = true;
        rightOpen = false;
      }}
    >
      <i>format_list_numbered</i>
      <span>ステップ</span>
    </button>
  {/if}

  <div class="max truncate">
    {#if currentStep}
      <strong>{currentStep.label}</strong>
      <span class="small-text"> ({selectedStepIndex + 1} / {effectiveActions.length})</span>
    {:else}
      <strong>{preset.meta.name}</strong>
    {/if}
  </div>

  {#if onsave}
    <button type="button" class={isDirty ? "primary small" : "border small"} onclick={onsave}>
      <i>save</i>
      <span>保存</span>
    </button>
  {/if}

  {#if onsaveas}
    <button type="button" class="border small" onclick={onsaveas}>
      <i>save_as</i>
      <span>別名保存</span>
    </button>
  {/if}

  <button type="button" class="transparent small" onclick={() => (settingsOpen = true)}>
    <i>tune</i>
    <span>詳細設定</span>
  </button>

  {#if !isWide}
    <button
      type="button"
      class="chip round"
      onclick={() => {
        rightOpen = true;
        leftOpen = false;
      }}
    >
      <i>sliders</i>
      <span>編集</span>
    </button>
  {/if}
</nav>

<div class="small-space"></div>

<!-- LCDプレビュー本体 -->
<article class="surface-container-high round no-padding lcd-frame">
  <LcdScreen
    slide={previewSlide}
    layerSlots={preset.layerSlots}
    {imageUrls}
    activeLayerIndices={resolvedState.layerIndices}
  />
</article>

<div class="space"></div>

<!-- ステップ移動・音声試聴バー -->
<nav class="center-align">
  <button
    type="button"
    class="circle fill"
    disabled={selectedStepIndex <= 0}
    aria-label="前のステップ"
    onclick={() => selectStep(selectedStepIndex - 1)}
  >
    <i>skip_previous</i>
  </button>

  <button type="button" class="primary" disabled={!currentStep} onclick={playCurrentStepAudio}>
    <i>play_arrow</i>
    <span>音声試聴</span>
  </button>

  <button type="button" class="circle border" aria-label="音声停止" onclick={() => previewAudio.stop()}>
    <i>stop</i>
  </button>

  <button
    type="button"
    class="circle fill"
    disabled={selectedStepIndex >= effectiveActions.length - 1}
    aria-label="次のステップ"
    onclick={() => selectStep(selectedStepIndex + 1)}
  >
    <i>skip_next</i>
  </button>
</nav>

<!-- 詳細設定モーダル -->
<EditorSettingsModal
  bind:open={settingsOpen}
  bind:preset
  bind:timetableCsv
  {masterStops}
  {isConverting}
  {oncreate}
  {onimport}
  onloadcsv={loadTimetableCsvFile}
  onregisteraudio={registerAudioFile}
  onplayaudio={playPreviewAudio}
  onpruneimages={pruneUnusedImages}
  onpruneaudios={pruneUnusedAudios}
/>

<style>
  .lcd-frame {
    aspect-ratio: 16 / 9;
    overflow: hidden;
  }

  .truncate {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
