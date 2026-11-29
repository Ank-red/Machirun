<script lang="ts">
  // --- Imports ---

  import { PresetService } from "../core/preset";
  import type { RoutePreset } from "../core/types";
  import Dropdown from "./Dropdown.svelte";
  import FileButton from "./FileButton.svelte";

  // --- Types ---

  /** 設定モーダル内のタブ種別 */
  type SettingsTab = "general" | "lcd" | "slots" | "audioGroups" | "phases" | "actions";

  // --- Constants ---

  /** 割り込みアクションで選択可能なショートカットキー一覧 */
  const SHORTCUT_KEY_OPTIONS = [
    { value: "Space", label: "Space" },
    { value: "Enter", label: "Enter" },
    { value: "Digit1", label: "1" },
    { value: "Digit2", label: "2" },
    { value: "Digit3", label: "3" },
    { value: "Digit4", label: "4" },
    { value: "Digit5", label: "5" },
    { value: "Digit6", label: "6" },
    { value: "Digit7", label: "7" },
    { value: "Digit8", label: "8" },
    { value: "Digit9", label: "9" },
  ];

  // --- Props ---

  let {
    open = $bindable(false),
    preset = $bindable(),
    timetableCsv = $bindable(""),
    masterStops,
    isConverting = false,
    oncreate,
    onimport,
    onloadcsv,
    onregisteraudio,
    onplayaudio,
    onpruneimages,
    onpruneaudios,
  }: {
    open: boolean;
    preset: RoutePreset;
    timetableCsv: string;
    masterStops: string[];
    isConverting?: boolean;
    oncreate?: () => void;
    onimport?: () => void;
    onloadcsv: (files: FileList) => void;
    onregisteraudio: (file: File) => Promise<string | null>;
    onplayaudio: (playAudioSlots?: string[], directAudioId?: string) => void;
    onpruneimages: () => void;
    onpruneaudios: () => void;
  } = $props();

  // --- State ---

  /** 現在開いている設定タブ */
  let activeTab = $state<SettingsTab>("general");

  /** 新規画像レイヤースロット名入力値 */
  let newLayerName = $state("");

  /** 新規音声スロット名入力値 */
  let newAudioSlotName = $state("");

  /** 音声グループへの既存音声追加用一時選択マップ */
  let pendingGroupAudioId = $state<Record<string, string>>({});

  // --- Derived ---

  /** LCDグループ選択用のドロップダウン選択肢 */
  let lcdGroupOptions = $derived([
    { value: "", label: "（変更なし）" },
    ...Object.entries(preset.lcdGroups).map(([no, grp]) => ({
      value: no,
      label: `#${no} ${grp.name}`,
    })),
  ]);

  /** 登録済み画像のドロップダウン選択肢 */
  let imageOptions = $derived([
    { value: "", label: "（なし）" },
    ...Object.entries(preset.images).map(([id, asset]) => ({
      value: id,
      label: asset.originalName,
    })),
  ]);

  /** 単体音声のみのドロップダウン選択肢（音声グループ構成用） */
  let singleAudioOptions = $derived([
    { value: "", label: "（音声を選択）" },
    ...Object.entries(preset.audios).map(([id, asset]) => ({
      value: id,
      label: asset.originalName,
    })),
  ]);

  /** 音声・音声グループのドロップダウン選択肢 */
  let audioTargetOptions = $derived([
    { value: "", label: "（なし）" },
    ...Object.entries(preset.audioGroups ?? {}).map(([no, grp]) => ({
      value: `group:${no}`,
      label: `[グループ #${no}] ${grp.name}`,
    })),
    ...Object.entries(preset.audios).map(([id, asset]) => ({
      value: id,
      label: asset.originalName,
    })),
  ]);

  /** 例外ステップ差し込み位置の選択肢 */
  let insertPositionOptions = $derived([
    { value: "-1", label: "始発の前（運行開始直後）" },
    ...masterStops.map((name, idx) => ({
      value: String(idx),
      label: `#${idx + 1} ${name} の直後`,
    })),
  ]);

  // --- LCD Group Handlers ---

  /**
   * 新規LCDグループを追加する
   */
  function addLcdGroup(): void {
    const nextNo = PresetService.getNextGroupNumber(preset.lcdGroups);
    preset.lcdGroups[nextNo] = {
      name: `LCDグループ ${nextNo}`,
      loop: true,
      slides: [
        {
          baseImageId: "",
          durationSec: 8,
          visibleLayers: Object.keys(preset.layerSlots),
        },
      ],
    };
  }

  /**
   * 指定したLCDグループを削除する（最低1グループは残す）
   * @param groupNo 削除対象のグループ番号
   */
  function removeLcdGroup(groupNo: string): void {
    if (Object.keys(preset.lcdGroups).length <= 1) return;
    PresetService.removeLcdGroup(preset, groupNo);
    onpruneimages();
  }

  // --- Slot Handlers ---

  /**
   * 新規画像レイヤースロットを追加する
   */
  function addLayerSlot(): void {
    const label = newLayerName.trim() || `レイヤー ${Object.keys(preset.layerSlots).length + 1}`;
    const key = `layer_${crypto.randomUUID().slice(0, 6)}`;
    preset.layerSlots[key] = {
      name: label,
      linkedToCsvStop: true,
      defaultItemId: "",
      items: {},
    };
    newLayerName = "";
  }

  /**
   * 指定した画像レイヤースロットを削除する
   * @param slotKey 削除対象のキー
   */
  function removeLayerSlot(slotKey: string): void {
    PresetService.removeLayerSlot(preset, slotKey);
    onpruneimages();
  }

  /**
   * 新規音声スロットを追加する
   */
  function addAudioSlot(): void {
    const label = newAudioSlotName.trim() || `音声枠 ${Object.keys(preset.audioSlots).length + 1}`;
    const key = `audio_${crypto.randomUUID().slice(0, 6)}`;
    preset.audioSlots[key] = {
      name: label,
      linkedToCsvStop: true,
      inheritPrevious: false,
      defaultItemId: "",
      items: {},
    };
    newAudioSlotName = "";
  }

  /**
   * 指定した音声スロットを削除する
   * @param slotKey 削除対象のキー
   */
  function removeAudioSlot(slotKey: string): void {
    PresetService.removeAudioSlot(preset, slotKey);
    onpruneaudios();
  }

  // --- Audio Group Handlers ---

  /**
   * 新規音声グループを追加する
   */
  function addAudioGroup(): void {
    if (!preset.audioGroups) preset.audioGroups = {};
    const nextNo = PresetService.getNextGroupNumber(preset.audioGroups);
    preset.audioGroups[nextNo] = {
      name: `音声グループ ${nextNo}`,
      audioIds: [],
    };
  }

  /**
   * 指定した音声グループを削除する
   * @param groupNo 削除対象のグループ番号
   */
  function removeAudioGroup(groupNo: string): void {
    PresetService.removeAudioGroup(preset, groupNo);
    onpruneaudios();
  }

  /**
   * 音声グループに既存の音声IDを末尾追加する
   * @param groupNo 対象の音声グループ番号
   */
  function appendExistingAudioToGroup(groupNo: string): void {
    const audioId = pendingGroupAudioId[groupNo];
    const grp = preset.audioGroups?.[groupNo];
    if (!audioId || !grp) return;
    grp.audioIds = [...grp.audioIds, audioId];
    pendingGroupAudioId[groupNo] = "";
  }

  /**
   * ファイルから新規音声を登録して音声グループの末尾へ追加する
   * @param groupNo 対象の音声グループ番号
   * @param files 選択されたファイル一覧
   */
  async function appendFileAudioToGroup(groupNo: string, files: FileList): Promise<void> {
    const grp = preset.audioGroups?.[groupNo];
    if (!grp) return;
    for (const file of Array.from(files)) {
      const hashId = await onregisteraudio(file);
      if (hashId) {
        grp.audioIds = [...grp.audioIds, hashId];
      }
    }
  }

  /**
   * 音声グループ内の音声順序を上下に移動する
   * @param groupNo 対象の音声グループ番号
   * @param idx 移動元インデックス
   * @param direction 移動方向 (-1: 上へ, 1: 下へ)
   */
  function moveGroupAudio(groupNo: string, idx: number, direction: -1 | 1): void {
    const grp = preset.audioGroups?.[groupNo];
    if (!grp) return;
    const target = idx + direction;
    if (target < 0 || target >= grp.audioIds.length) return;
    const next = [...grp.audioIds];
    [next[idx], next[target]] = [next[target], next[idx]];
    grp.audioIds = next;
  }

  /**
   * 音声グループから指定位置の音声を除外する
   * @param groupNo 対象の音声グループ番号
   * @param idx 除外するインデックス
   */
  function removeGroupAudioAt(groupNo: string, idx: number): void {
    const grp = preset.audioGroups?.[groupNo];
    if (!grp) return;
    grp.audioIds = grp.audioIds.filter((_, i) => i !== idx);
    onpruneaudios();
  }

  // --- Progression Phase Handlers ---

  /**
   * 進行フェーズへ新規フェーズを追加する
   */
  function addPhase(): void {
    preset.progressionPhases.push({
      id: `phase_${crypto.randomUUID().slice(0, 6)}`,
      label: "新規フェーズ",
      lcdGroupNo: undefined,
      playAudioSlots: [],
      applyAtFirstStop: true,
      applyAtMiddleStops: true,
      applyAtLastStop: true,
    });
  }

  /**
   * 進行フェーズの並び順を上下に移動する
   * @param idx 移動元インデックス
   * @param direction 移動方向 (-1: 上へ, 1: 下へ)
   */
  function movePhase(idx: number, direction: -1 | 1): void {
    const target = idx + direction;
    if (target < 0 || target >= preset.progressionPhases.length) return;
    const temp = preset.progressionPhases[idx];
    preset.progressionPhases[idx] = preset.progressionPhases[target];
    preset.progressionPhases[target] = temp;
  }

  /**
   * 進行フェーズを削除する（最低1件は残す）
   * @param idx 削除するインデックス
   */
  function removePhase(idx: number): void {
    if (preset.progressionPhases.length <= 1) return;
    const targetId = preset.progressionPhases[idx]?.id;
    preset.progressionPhases.splice(idx, 1);
    if (targetId && preset.stopLcdOverrides) {
      for (const map of Object.values(preset.stopLcdOverrides)) {
        delete map[targetId];
      }
    }
  }

  // --- Exception & Interrupt Handlers ---

  /**
   * 例外ステップの直接指定音声をファイルから登録して割り当てる
   * @param idx 例外ステップのインデックス
   * @param files 選択されたファイル一覧
   */
  async function replaceActionDirectAudio(idx: number, files: FileList): Promise<void> {
    const file = files[0];
    const step = preset.actions[idx];
    if (!file || !step) return;
    const hashId = await onregisteraudio(file);
    if (!hashId) return;
    step.playAudioId = hashId;
    onpruneaudios();
  }

  /**
   * 新規割り込みアクションを追加する
   */
  function addInterrupt(): void {
    preset.interrupts.push({
      id: `intr_${crypto.randomUUID().slice(0, 6)}`,
      label: "次止まります (降車ボタン)",
      shortcutKey: "Space",
      lcdGroupNo: undefined,
      playAudioSlots: [],
      playAudioId: undefined,
    });
  }

  /**
   * 割り込みアクションを削除する
   * @param idx 削除するインデックス
   */
  function removeInterrupt(idx: number): void {
    preset.interrupts.splice(idx, 1);
    onpruneaudios();
  }

  /**
   * 割り込みアクションの直接指定音声をファイルから登録して割り当てる
   * @param idx 割り込みアクションのインデックス
   * @param files 選択されたファイル一覧
   */
  async function replaceInterruptDirectAudio(idx: number, files: FileList): Promise<void> {
    const file = files[0];
    const intr = preset.interrupts[idx];
    if (!file || !intr) return;
    const hashId = await onregisteraudio(file);
    if (!hashId) return;
    intr.playAudioId = hashId;
    onpruneaudios();
  }

  /**
   * タブを切り替える
   * @param e クリックイベント
   * @param tab 切り替え先のタブ
   */
  function selectTab(e: MouseEvent, tab: SettingsTab): void {
    e.preventDefault();
    activeTab = tab;
  }
</script>

<!-- プリセット詳細設定モーダル -->
<div class="overlay" class:active={open} role="presentation" onclick={() => (open = false)}></div>

<!-- svelte-ignore a11y_label_has_associated_control -->
<dialog class="modal surface-container settings-modal" class:active={open}>
  <div class="row">
    <h6 class="small max no-margin">プリセット詳細設定</h6>
    <button type="button" class="circle transparent" aria-label="閉じる" onclick={() => (open = false)}>
      <i>close</i>
    </button>
  </div>

  <div class="tabs left-align scroll">
    <a href="#tab-general" class:active={activeTab === "general"} onclick={(e) => selectTab(e, "general")}>
      <i>tune</i>
      <span>基本・ダイヤ</span>
    </a>
    <a href="#tab-lcd" class:active={activeTab === "lcd"} onclick={(e) => selectTab(e, "lcd")}>
      <i>tv</i>
      <span>LCDグループ</span>
    </a>
    <a href="#tab-slots" class:active={activeTab === "slots"} onclick={(e) => selectTab(e, "slots")}>
      <i>layers</i>
      <span>レイヤー・音声枠</span>
    </a>
    <a href="#tab-audio-groups" class:active={activeTab === "audioGroups"} onclick={(e) => selectTab(e, "audioGroups")}>
      <i>queue_music</i>
      <span>音声グループ</span>
    </a>
    <a href="#tab-phases" class:active={activeTab === "phases"} onclick={(e) => selectTab(e, "phases")}>
      <i>route</i>
      <span>進行ルール</span>
    </a>
    <a href="#tab-actions" class:active={activeTab === "actions"} onclick={(e) => selectTab(e, "actions")}>
      <i>bolt</i>
      <span>例外・割り込み</span>
    </a>
  </div>

  <div class="small-space"></div>

  <div class="modal-body scroll">
    {#if activeTab === "general"}
      <!-- 基本設定・時刻表CSV -->
      <div class="field label border">
        <input type="text" bind:value={preset.meta.name} />
        <label>プリセット名</label>
      </div>

      <div class="row">
        <span class="small-text bold max">時刻表CSV（停留所数: {masterStops.length}）</span>
        <FileButton label="CSV読込" icon="upload_file" accept=".csv,text/csv" onselect={onloadcsv} />
      </div>

      <div class="small-space"></div>

      <div class="field textarea border">
        <textarea rows="8" bind:value={timetableCsv} placeholder="OptDia形式のCSVを貼り付け、または上のボタンから読込"
        ></textarea>
      </div>

      <nav class="right-align">
        {#if oncreate}
          <button type="button" class="border" onclick={oncreate}>
            <i>add</i>
            <span>新規作成</span>
          </button>
        {/if}
        {#if onimport}
          <button type="button" class="border" onclick={onimport}>
            <i>folder_open</i>
            <span>別ファイルを開く</span>
          </button>
        {/if}
      </nav>
    {:else if activeTab === "lcd"}
      <!-- LCDグループ管理 -->
      <div class="row">
        <span class="small-text max"
          >車内LCDの表示パターン単位を管理します。スライド内容や画像はメイン画面の右ペインから編集できます。</span
        >
        <button type="button" class="primary small" onclick={addLcdGroup}>
          <i>add</i>
          <span>グループ追加</span>
        </button>
      </div>

      <div class="small-space"></div>

      {#each Object.entries(preset.lcdGroups) as [groupNo, grp] (groupNo)}
        <article class="surface-container-low round small-padding bottom-margin">
          <div class="row wrap">
            <span class="chip fill small bold">#{groupNo}</span>
            <div class="field border small max no-margin">
              <input type="text" bind:value={grp.name} placeholder="グループ名" />
            </div>
            <label class="checkbox">
              <input type="checkbox" bind:checked={grp.loop} />
              <span class="small-text">ループ</span>
            </label>
            <span class="small-text">スライド {grp.slides.length} 枚</span>
            <button
              type="button"
              class="circle transparent small"
              disabled={Object.keys(preset.lcdGroups).length <= 1}
              aria-label="グループを削除"
              onclick={() => removeLcdGroup(groupNo)}
            >
              <i>delete</i>
            </button>
          </div>
        </article>
      {/each}
    {:else if activeTab === "slots"}
      <!-- 画像レイヤースロット管理 -->
      <div class="row">
        <h6 class="small max no-margin">画像レイヤー枠</h6>
        <div class="field border small no-margin">
          <input type="text" bind:value={newLayerName} placeholder="新規レイヤー名" />
        </div>
        <button type="button" class="primary small" onclick={addLayerSlot}>
          <i>add</i>
          <span>追加</span>
        </button>
      </div>

      <div class="small-space"></div>

      {#each Object.entries(preset.layerSlots) as [slotKey, slot] (slotKey)}
        <article class="surface-container-low round small-padding bottom-margin">
          <div class="row wrap">
            <code class="small-text">{slotKey}</code>
            <div class="field border small max no-margin">
              <input type="text" bind:value={slot.name} placeholder="表示名" />
            </div>
            <label class="checkbox">
              <input type="checkbox" bind:checked={slot.linkedToCsvStop} />
              <span class="small-text">停留所連動</span>
            </label>
            <Dropdown
              value={slot.defaultItemId ?? ""}
              options={imageOptions}
              label="既定画像"
              onchange={(val) => {
                slot.defaultItemId = val;
                onpruneimages();
              }}
            />
            <button
              type="button"
              class="circle transparent small"
              aria-label="レイヤー枠を削除"
              onclick={() => removeLayerSlot(slotKey)}
            >
              <i>delete</i>
            </button>
          </div>
        </article>
      {/each}

      <div class="space"></div>
      <hr />
      <div class="space"></div>

      <!-- 音声スロット管理 -->
      <div class="row">
        <h6 class="small max no-margin">音声スロット枠</h6>
        <div class="field border small no-margin">
          <input type="text" bind:value={newAudioSlotName} placeholder="新規音声枠名" />
        </div>
        <button type="button" class="primary small" onclick={addAudioSlot}>
          <i>add</i>
          <span>追加</span>
        </button>
      </div>

      <div class="small-space"></div>

      {#each Object.entries(preset.audioSlots) as [slotKey, slot] (slotKey)}
        <article class="surface-container-low round small-padding bottom-margin">
          <div class="row wrap">
            <code class="small-text">{slotKey}</code>
            <div class="field border small max no-margin">
              <input type="text" bind:value={slot.name} placeholder="表示名" />
            </div>
            <label class="checkbox">
              <input type="checkbox" bind:checked={slot.linkedToCsvStop} />
              <span class="small-text">停留所連動</span>
            </label>
            <label class="checkbox">
              <input type="checkbox" bind:checked={slot.inheritPrevious} />
              <span class="small-text">直前を継承</span>
            </label>
            <Dropdown
              value={slot.defaultItemId ?? ""}
              options={audioTargetOptions}
              label="既定音声"
              onchange={(val) => {
                slot.defaultItemId = val;
                onpruneaudios();
              }}
            />
            <button
              type="button"
              class="circle transparent small"
              aria-label="音声枠を削除"
              onclick={() => removeAudioSlot(slotKey)}
            >
              <i>delete</i>
            </button>
          </div>
        </article>
      {/each}
    {:else if activeTab === "audioGroups"}
      <!-- 音声グループ管理 -->
      <div class="row">
        <span class="small-text max"
          >複数の音声を順番に連続再生するグループ（例：チャイム＋案内放送）を定義します。</span
        >
        <button type="button" class="primary small" onclick={addAudioGroup}>
          <i>add</i>
          <span>グループ追加</span>
        </button>
      </div>

      <div class="small-space"></div>

      {#if Object.keys(preset.audioGroups ?? {}).length === 0}
        <p class="small-text">音声グループはまだありません。</p>
      {:else}
        {#each Object.entries(preset.audioGroups ?? {}) as [groupNo, grp] (groupNo)}
          <article class="surface-container-low round small-padding bottom-margin">
            <div class="row wrap">
              <span class="chip fill small bold">#{groupNo}</span>
              <div class="field border small max no-margin">
                <input type="text" bind:value={grp.name} placeholder="グループ名" />
              </div>
              <button
                type="button"
                class="circle border small"
                title="グループを試聴"
                aria-label="グループを試聴"
                onclick={() => onplayaudio([], `group:${groupNo}`)}
              >
                <i>play_arrow</i>
              </button>
              <button
                type="button"
                class="circle transparent small"
                aria-label="音声グループを削除"
                onclick={() => removeAudioGroup(groupNo)}
              >
                <i>delete</i>
              </button>
            </div>

            <div class="small-space"></div>

            {#if grp.audioIds.length === 0}
              <p class="small-text no-margin">音声が登録されていません。</p>
            {:else}
              <ul class="list no-space">
                {#each grp.audioIds as audioId, idx (`${audioId}-${idx}`)}
                  <li class="row small-padding">
                    <span class="small-text">{idx + 1}.</span>
                    <span class="max truncate small-text">{preset.audios[audioId]?.originalName ?? audioId}</span>
                    <button
                      type="button"
                      class="circle transparent small"
                      disabled={idx === 0}
                      aria-label="上へ移動"
                      onclick={() => moveGroupAudio(groupNo, idx, -1)}
                    >
                      <i>arrow_upward</i>
                    </button>
                    <button
                      type="button"
                      class="circle transparent small"
                      disabled={idx === grp.audioIds.length - 1}
                      aria-label="下へ移動"
                      onclick={() => moveGroupAudio(groupNo, idx, 1)}
                    >
                      <i>arrow_downward</i>
                    </button>
                    <button
                      type="button"
                      class="circle transparent small"
                      aria-label="除外"
                      onclick={() => removeGroupAudioAt(groupNo, idx)}
                    >
                      <i>close</i>
                    </button>
                  </li>
                {/each}
              </ul>
            {/if}

            <div class="small-space"></div>

            <div class="row wrap">
              <Dropdown
                value={pendingGroupAudioId[groupNo] ?? ""}
                options={singleAudioOptions}
                full={true}
                onchange={(val) => {
                  pendingGroupAudioId[groupNo] = val;
                }}
              />
              <button
                type="button"
                class="border small"
                disabled={!pendingGroupAudioId[groupNo]}
                onclick={() => appendExistingAudioToGroup(groupNo)}
              >
                <i>add</i>
                <span>既存を追加</span>
              </button>
              <FileButton
                label="ファイルから追加"
                icon="audio_file"
                accept="audio/*"
                multiple={true}
                disabled={isConverting}
                onselect={(files) => appendFileAudioToGroup(groupNo, files)}
              />
            </div>
          </article>
        {/each}
      {/if}
    {:else if activeTab === "phases"}
      <!-- 進行フェーズ管理 -->
      <div class="row wrap">
        <span class="small-text max">1停留所あたりの基本進行パターンを定義します。</span>
        <button
          type="button"
          class="border small"
          onclick={() => {
            preset.progressionPhases = PresetService.createPhaseTemplate("1-step");
          }}
        >
          1段階テンプレ
        </button>
        <button
          type="button"
          class="border small"
          onclick={() => {
            preset.progressionPhases = PresetService.createPhaseTemplate("3-step");
          }}
        >
          3段階テンプレ
        </button>
        <button type="button" class="primary small" onclick={addPhase}>
          <i>add</i>
          <span>フェーズ追加</span>
        </button>
      </div>

      <div class="small-space"></div>

      {#each preset.progressionPhases as phase, idx (phase.id)}
        <article class="surface-container-low round small-padding bottom-margin">
          <div class="row wrap">
            <span class="chip fill small bold">{idx + 1}</span>
            <div class="field border small max no-margin">
              <input type="text" bind:value={phase.label} placeholder="フェーズ名" />
            </div>
            <Dropdown
              value={phase.lcdGroupNo !== undefined ? String(phase.lcdGroupNo) : ""}
              options={lcdGroupOptions}
              label="既定LCD"
              onchange={(val) => {
                phase.lcdGroupNo = val ? Number(val) : undefined;
              }}
            />
            <button
              type="button"
              class="circle transparent small"
              disabled={idx === 0}
              aria-label="上へ"
              onclick={() => movePhase(idx, -1)}
            >
              <i>arrow_upward</i>
            </button>
            <button
              type="button"
              class="circle transparent small"
              disabled={idx === preset.progressionPhases.length - 1}
              aria-label="下へ"
              onclick={() => movePhase(idx, 1)}
            >
              <i>arrow_downward</i>
            </button>
            <button
              type="button"
              class="circle transparent small"
              disabled={preset.progressionPhases.length <= 1}
              aria-label="削除"
              onclick={() => removePhase(idx)}
            >
              <i>delete</i>
            </button>
          </div>

          <div class="small-space"></div>

          <div class="row wrap">
            <span class="small-text bold">適用停留所:</span>
            <label class="checkbox">
              <input type="checkbox" bind:checked={phase.applyAtFirstStop} />
              <span class="small-text">始発</span>
            </label>
            <label class="checkbox">
              <input type="checkbox" bind:checked={phase.applyAtMiddleStops} />
              <span class="small-text">途中</span>
            </label>
            <label class="checkbox">
              <input type="checkbox" bind:checked={phase.applyAtLastStop} />
              <span class="small-text">終点</span>
            </label>
          </div>

          {#if Object.keys(preset.audioSlots).length > 0}
            <div class="small-space"></div>
            <div class="row wrap">
              <span class="small-text bold">再生音声枠:</span>
              {#each Object.entries(preset.audioSlots) as [slotKey, slot] (slotKey)}
                <label class="checkbox">
                  <input
                    type="checkbox"
                    checked={phase.playAudioSlots.includes(slotKey)}
                    onchange={(e) => {
                      phase.playAudioSlots = PresetService.toggleKeyInList(
                        phase.playAudioSlots,
                        slotKey,
                        e.currentTarget.checked,
                      );
                    }}
                  />
                  <span class="small-text">{slot.name}</span>
                </label>
              {/each}
            </div>
          {/if}
        </article>
      {/each}
    {:else if activeTab === "actions"}
      <!-- 例外差し込みステップ管理 -->
      <div class="row">
        <h6 class="small max no-margin">例外差し込みステップ（業務放送など）</h6>
        <button type="button" class="primary small" onclick={() => PresetService.addExceptionStep(preset)}>
          <i>add</i>
          <span>ステップ追加</span>
        </button>
      </div>

      <div class="small-space"></div>

      {#if preset.actions.length === 0}
        <p class="small-text">例外ステップはありません。</p>
      {:else}
        {#each preset.actions as step, idx (`action-${idx}`)}
          <article class="surface-container-low round small-padding bottom-margin">
            <div class="row wrap">
              <div class="field border small max no-margin">
                <input type="text" bind:value={step.label} placeholder="ステップ名" />
              </div>
              <Dropdown
                value={String(step.insertAfterStopIdx ?? -1)}
                options={insertPositionOptions}
                label="差し込み位置"
                onchange={(val) => {
                  step.insertAfterStopIdx = Number(val);
                }}
              />
              <Dropdown
                value={step.setLcdGroupNo !== undefined ? String(step.setLcdGroupNo) : ""}
                options={lcdGroupOptions}
                label="LCDグループ"
                onchange={(val) => {
                  step.setLcdGroupNo = val ? Number(val) : undefined;
                }}
              />
              <button
                type="button"
                class="circle transparent small"
                title="複製"
                aria-label="複製"
                onclick={() => PresetService.duplicateActionStep(preset, idx)}
              >
                <i>content_copy</i>
              </button>
              <button
                type="button"
                class="circle transparent small"
                disabled={idx === 0}
                aria-label="上へ"
                onclick={() => PresetService.moveActionStep(preset, idx, -1)}
              >
                <i>arrow_upward</i>
              </button>
              <button
                type="button"
                class="circle transparent small"
                disabled={idx === preset.actions.length - 1}
                aria-label="下へ"
                onclick={() => PresetService.moveActionStep(preset, idx, 1)}
              >
                <i>arrow_downward</i>
              </button>
              <button
                type="button"
                class="circle transparent small"
                aria-label="削除"
                onclick={() => {
                  PresetService.removeActionStep(preset, idx);
                  onpruneaudios();
                }}
              >
                <i>delete</i>
              </button>
            </div>

            <div class="small-space"></div>

            <div class="row wrap">
              <Dropdown
                value={step.playAudioId ?? ""}
                options={audioTargetOptions}
                label="直接指定音声"
                full={true}
                onchange={(val) => {
                  step.playAudioId = val || undefined;
                  onpruneaudios();
                }}
              />
              <FileButton
                label={step.playAudioId ? "差し替え" : "設定"}
                icon="audio_file"
                accept="audio/*"
                disabled={isConverting}
                onselect={(files) => replaceActionDirectAudio(idx, files)}
              />
              <button
                type="button"
                class="circle border small"
                title="試聴"
                aria-label="試聴"
                onclick={() => onplayaudio(step.playAudioSlots, step.playAudioId)}
              >
                <i>play_arrow</i>
              </button>
            </div>
          </article>
        {/each}
      {/if}

      <div class="space"></div>
      <hr />
      <div class="space"></div>

      <!-- 割り込みアクション（降車ボタン等）管理 -->
      <div class="row">
        <h6 class="small max no-margin">割り込みアクション（降車ボタン等）</h6>
        <button type="button" class="primary small" onclick={addInterrupt}>
          <i>add</i>
          <span>割り込み追加</span>
        </button>
      </div>

      <div class="small-space"></div>

      {#if preset.interrupts.length === 0}
        <p class="small-text">割り込みアクションはありません。</p>
      {:else}
        {#each preset.interrupts as intr, idx (intr.id)}
          <article class="surface-container-low round small-padding bottom-margin">
            <div class="row wrap">
              <div class="field border small max no-margin">
                <input type="text" bind:value={intr.label} placeholder="表示ラベル" />
              </div>
              <Dropdown bind:value={intr.shortcutKey} options={SHORTCUT_KEY_OPTIONS} label="キー" />
              <Dropdown
                value={intr.lcdGroupNo !== undefined ? String(intr.lcdGroupNo) : ""}
                options={lcdGroupOptions}
                label="LCDグループ"
                onchange={(val) => {
                  intr.lcdGroupNo = val ? Number(val) : undefined;
                }}
              />
              <button
                type="button"
                class="circle transparent small"
                aria-label="削除"
                onclick={() => removeInterrupt(idx)}
              >
                <i>delete</i>
              </button>
            </div>

            <div class="small-space"></div>

            <div class="row wrap">
              <Dropdown
                value={intr.playAudioId ?? ""}
                options={audioTargetOptions}
                label="直接指定音声"
                full={true}
                onchange={(val) => {
                  intr.playAudioId = val || undefined;
                  onpruneaudios();
                }}
              />
              <FileButton
                label={intr.playAudioId ? "差し替え" : "設定"}
                icon="audio_file"
                accept="audio/*"
                disabled={isConverting}
                onselect={(files) => replaceInterruptDirectAudio(idx, files)}
              />
              <button
                type="button"
                class="circle border small"
                title="試聴"
                aria-label="試聴"
                onclick={() => onplayaudio(intr.playAudioSlots, intr.playAudioId)}
              >
                <i>play_arrow</i>
              </button>
            </div>

            {#if Object.keys(preset.audioSlots).length > 0}
              <div class="small-space"></div>
              <div class="row wrap">
                <span class="small-text bold">併用音声枠:</span>
                {#each Object.entries(preset.audioSlots) as [slotKey, slot] (slotKey)}
                  <label class="checkbox">
                    <input
                      type="checkbox"
                      checked={intr.playAudioSlots.includes(slotKey)}
                      onchange={(e) => {
                        intr.playAudioSlots = PresetService.toggleKeyInList(
                          intr.playAudioSlots,
                          slotKey,
                          e.currentTarget.checked,
                        );
                      }}
                    />
                    <span class="small-text">{slot.name}</span>
                  </label>
                {/each}
              </div>
            {/if}
          </article>
        {/each}
      {/if}
    {/if}
  </div>
</dialog>

<style>
  .modal-body {
    max-block-size: 65vh;
    overflow-y: auto;
    padding-inline-end: 0.25rem;
  }

  .settings-modal {
    inline-size: min(92vw, 56rem);
    max-block-size: 88vh;
  }

  .truncate {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
