<script lang="ts">
  import Header from "../components/Header.svelte";
</script>

<Header title="Machirun" activePage="passenger" />

<!-- 乗客向け運行位置案内画面（準備中） -->
<main class="responsive passenger-main">
  <article class="border round large-padding center-align hero-card">
    <i class="extra primary-text">directions_bus</i>
    <h5 class="bold">町林市バス 運行位置案内</h5>
    <p class="secondary-text">
      乗客向けのリアルタイム運行位置案内機能は現在準備中です。<br />
      公開までの間は、町林市マップおよび運転手向けデスクトップアプリをご利用いただけます。
    </p>

    <div class="space"></div>

    <nav class="center-align wrap action-nav">
      <a class="button primary" href="/map/">
        <i>map</i>
        <span>町林市マップを開く</span>
      </a>
      <a class="button border" href="/download/">
        <i>download</i>
        <span>Machirun Driver をダウンロード</span>
      </a>
    </nav>
  </article>
</main>

<style>
  .passenger-main {
    display: flex;
    justify-content: center;
    padding: 6rem 1rem 3rem;
  }

  .hero-card {
    max-inline-size: 44rem;
    width: 100%;
  }

  .secondary-text {
    line-height: 1.7;
    opacity: 0.82;
  }

  .action-nav {
    gap: 0.75rem;
  }
</style>
