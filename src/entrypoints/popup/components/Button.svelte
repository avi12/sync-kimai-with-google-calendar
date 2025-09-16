<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    variant?: "primary" | "secondary" | "ghost";
    size?: "sm" | "md" | "lg";
    fullWidth?: boolean;
    children: Snippet;

    [key: string]: unknown;
  }

  const { variant = "primary", size = "md", fullWidth = false, children, ...restProps }: Props = $props();
</script>

<button class="{variant} {size}" class:full-width={fullWidth} {...restProps}>
  {@render children()}
</button>

<style>
  button {
    --btn-bg: var(--primary-bg);
    --btn-color: var(--primary-color);
    --btn-border-color: hsl(214.3deg 31.8% 91.4%);
    --btn-hover-bg: var(--primary-hover-bg);

    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 0.25rem;
    font-weight: 500;
    cursor: pointer;
    border: 1px solid var(--btn-border-color);
    background-color: var(--btn-bg);
    color: var(--btn-color);
    transition: background-color 0.2s;

    &:hover:not([disabled]) {
      background-color: var(--btn-hover-bg);
    }

    &[disabled] {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  .primary {
    --btn-bg: hsl(208deg 100% 97%);
    --btn-color: hsl(222.2deg 84% 4.9%);
    --btn-hover-bg: hsl(120deg 73% 75%);

    @media (prefers-color-scheme: dark) {
      --btn-color: hsl(210deg 40% 98%);
      --btn-bg: hsl(222deg 47% 11%);
      --btn-hover-bg: hsl(120deg 60% 40%);
      --btn-border-color: hsl(217.2deg 32.6% 17.5%);
    }
  }

  .secondary {
    --btn-bg: hsl(120deg 73% 75%);
    --btn-color: hsl(210deg 40% 9.8%);
    --btn-border-color: hsl(210deg 40% 96.1%);
    --btn-hover-bg: hsl(120deg 73% 75% / 90%);

    @media (prefers-color-scheme: dark) {
      --btn-bg: hsl(120deg 60% 50%);
      --btn-color: hsl(210deg 40% 98%);
      --btn-border-color: hsl(210deg 40% 15%);
      --btn-hover-bg: hsl(210deg 40% 25%);
    }
  }

  .ghost {
    --btn-bg: transparent;
    --btn-color: hsl(197deg 71% 51%);
    --btn-hover-bg: hsl(197deg 71% 90%);
  }

  .sm {
    padding: 0.25rem 0.75rem;
    font-size: 0.875rem;
  }

  .md {
    padding: 0.5rem 1rem;
  }

  .lg {
    padding: 0.75rem 1.5rem;
    font-size: 1.125rem;
  }

  .full-width {
    width: 100%;
  }
</style>
