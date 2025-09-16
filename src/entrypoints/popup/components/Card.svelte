<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    header: Snippet;
    subheader?: Snippet;
    content: Snippet;
  }

  const { header, subheader, content }: Props = $props();
</script>

<article class="card">
  <section class="card-header">
    {@render header()}
  </section>
  {#if subheader}
    <section class="card-subheader">
      {@render subheader()}
    </section>
  {/if}
  <section class="card-content">
    {@render content()}
  </section>
</article>

<style>
  .card {
    border: none;
    background-color: var(--bg-color);
    margin: 1em;
    padding: 0.875em 1em;
    border-radius: 0.5em;
    box-sizing: border-box;

    --bg-color: hsl(208deg 100% 100%);

    @media (prefers-color-scheme: dark) {
      --bg-color: hsl(222deg 47% 15%);
    }
  }

  .card-subheader {
    margin-top: 1em;
  }

  .card-content {
    margin-top: 1em;
  }
</style>
