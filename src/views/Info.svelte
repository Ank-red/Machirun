<script lang="ts">
  // --- Imports ---

  import Dropdown from "../components/Dropdown.svelte";
  import { StreamService } from "../core/stream";
  import type {
    AvailableUpdateInfo,
    StreamSettings,
    StreamStatus,
  } from "../core/types";
  import { InfoState } from "../states/infoState.svelte";

  // --- Props ---

  let {
    availableUpdate = $bindable<AvailableUpdateInfo | null>(null),
    streamSettings = $bindable<StreamSettings>(StreamService.loadSettings()),
    streamStatus = {
      isStreaming: false,
      rtmpUrl: "",
      lastError: "",
      ffmpegAvailable: false,
    },
    isTogglingStream = false,
    isUpdating = false,
    updateProgress = 0,
    ontogglestream,
    onsavestreamsettings,
    onupdate,
  }: {
    availableUpdate?: AvailableUpdateInfo | null;
    streamSettings?: StreamSettings;
    streamStatus?: StreamStatus;
    isTogglingStream?: boolean;
    isUpdating?: boolean;
    updateProgress?: number;
    ontogglestream?: () => void;
    onsavestreamsettings?: () => void;
    onupdate?: () => void;
  } = $props();

  // --- State ---

  const state = new InfoState();
  let watchUrl = $derived(state.getWatchUrl(streamSettings));
</script>

<!-- ソフトウェア情報・OBS連携・変更履歴画面 -->
<section class="top-margin">
  <article class="border padding">
    <div class="row wrap-row">
      <div class="max">
        <h5 class="no-margin bold">Machirun (まちるん)</h5>
        <p class="small-text no-margin">{state.description}</p>
      </div>
      <span class="chip fill bold">v{state.version}</span>

      <Dropdown
        value={state.updateChannel}
        onchange={(ch) =>
          state.changeChannel(
            ch,
            (info) => (availableUpdate = info),
            isUpdating,
          )}
        options={state.channelOptions}
      />
      {#if availableUpdate}
        <button
          type="button"
          class="primary small"
          disabled={isUpdating}
          onclick={() => onupdate?.()}
        >
          <i>system_update_alt</i>
          <span>
            {isUpdating
              ? `更新中 (${updateProgress}%)`
              : `v${availableUpdate.version} にアップデート`}
          </span>
        </button>
      {:else}
        <button
          type="button"
          class="border small"
          disabled={state.isCheckingUpdate}
          onclick={() =>
            state.checkUpdate((info) => (availableUpdate = info), isUpdating)}
        >
          <i>refresh</i>
          <span>{state.isCheckingUpdate ? "確認中..." : "更新を確認"}</span>
        </button>
      {/if}

      {#if state.updateStatusMessage}
        <p class="small-text top-margin no-margin">
          {state.updateStatusMessage}
        </p>
      {/if}
    </div>

    <div class="space"></div>
    <hr />
    <div class="space"></div>

    <h6><i>sensors</i> VRChat 動画プレイヤー直接配信（OBS不要）</h6>
    <p class="small-text">
      「配信開始」を押して、下のURLをVRChat内の動画プレイヤー（TopazChat対応プレイヤー等）に貼り付けるだけで車内LCD映像と放送音声が再生されます。
    </p>

    {#if !streamStatus.ffmpegAvailable}
      <p class="small-text error-text bold">
        FFmpegが検出されていません。同梱バイナリまたはシステムのPATHを確認してください。
      </p>
    {/if}

    <div class="row wrap">
      <code class="padding fill round max truncate">{watchUrl}</code>
      <button
        type="button"
        class="border small"
        onclick={() => state.copyWatchUrl(streamSettings)}
      >
        <i>{state.watchUrlCopied ? "check" : "content_copy"}</i>
        <span>{state.watchUrlCopied ? "コピー完了" : "視聴URLをコピー"}</span>
      </button>
      <button
        type="button"
        class={streamStatus.isStreaming ? "error small" : "primary small"}
        disabled={isTogglingStream || !streamStatus.ffmpegAvailable}
        onclick={() => ontogglestream?.()}
      >
        <i>{streamStatus.isStreaming ? "stop_circle" : "sensors"}</i>
        <span>{streamStatus.isStreaming ? "配信停止" : "配信開始"}</span>
      </button>
    </div>

    {#if streamStatus.lastError}
      <p class="small-text error-text top-margin no-margin">
        エラー: {streamStatus.lastError}
      </p>
    {/if}

    <div class="small-space"></div>

    <details>
      <summary class="small-text bold">詳細設定</summary>
      <div class="small-space"></div>

      <div class="field label border small">
        <input
          type="text"
          bind:value={streamSettings.rtmpBaseUrl}
          onchange={() => onsavestreamsettings?.()}
        />
        <label>RTMP配信先ベースURL</label>
      </div>
      <div class="field label border small">
        <input
          type="text"
          bind:value={streamSettings.watchBaseUrl}
          onchange={() => onsavestreamsettings?.()}
        />
        <label>視聴用ベースURL</label>
      </div>
      <div class="row">
        <div class="field label border small max no-margin">
          <input
            type="text"
            bind:value={streamSettings.streamKey}
            onchange={() => onsavestreamsettings?.()}
          />
          <label>ストリームキー</label>
        </div>
        <button
          type="button"
          class="border small"
          disabled={streamStatus.isStreaming}
          onclick={() =>
            state.regenerateStreamKey(streamSettings, onsavestreamsettings)}
        >
          <i>autorenew</i>
          <span>キー再生成</span>
        </button>
      </div>

      <div class="small-space"></div>
      <hr />
      <div class="small-space"></div>

      <p class="small-text no-margin">
        OBS Studio ブラウザソース用URL（従来方式）:
      </p>
      <div class="row top-margin">
        <code class="padding fill round">{state.obsUrl}</code>
        <button
          type="button"
          class="border small"
          onclick={() => state.copyObsUrl()}
        >
          <i>{state.obsUrlCopied ? "check" : "content_copy"}</i>
          <span>{state.obsUrlCopied ? "コピー完了" : "URLをコピー"}</span>
        </button>
      </div>
    </details>
  </article>

  <div class="space"></div>

  <article class="border padding">
    <h6><i>history</i> バージョン・変更履歴</h6>
    {#if state.sections.length === 0}
      <p class="small-text">変更履歴データがありません。</p>
    {:else}
      {#each state.sections as sec, idx (`${sec.version}-${idx}`)}
        {#if idx > 0}
          <hr class="small-divider" />
        {/if}
        <div class="top-margin">
          <div class="row">
            <span class="chip primary small bold">{sec.version}</span>
            <span class="small-text">{sec.date}</span>
          </div>

          {#each sec.categories as cat (cat.key)}
            <div class="category-block">
              <div class="category-title bold small-text">
                <i class="tiny">{cat.icon}</i>
                <span>{cat.label}</span>
              </div>
              <ul class="changelog-list">
                {#each cat.commits as commit (commit.hash)}
                  <li>
                    <code class="small-text">{commit.hash}</code>
                    <span>{commit.message}</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/each}
        </div>
      {/each}
    {/if}
  </article>
</section>

<style>
  .small-divider {
    margin: 1rem 0;
    opacity: 0.2;
  }

  .category-block {
    margin-left: 0.5rem;
    margin-top: 0.5rem;
  }

  .category-title {
    align-items: center;
    display: inline-flex;
    gap: 0.3rem;
    margin-bottom: 0.2rem;
    opacity: 0.85;
  }

  .changelog-list {
    margin: 0.2rem 0 0.6rem 1.4rem;
    padding: 0;
  }

  .changelog-list li {
    align-items: baseline;
    display: flex;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
  }
</style>
