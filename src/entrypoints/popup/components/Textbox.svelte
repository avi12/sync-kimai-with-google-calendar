<script lang="ts">
  interface Props {
    value?: string;
    placeholder?: string;
    type: string;
    inputRef?: HTMLInputElement | null;

    [key: string]: unknown;
  }

  // eslint-disable-next-line prefer-const
  let { value = $bindable(), placeholder = "", type = "text", inputRef = $bindable(), ...restProps }: Props = $props();
</script>

<input {...restProps} bind:value {placeholder} {type} bind:this={inputRef}/>

<style>
  input {
    --textbox-bg: hsl(208deg 100% 97%);
    --textbox-text-color: black;
    --textbox-focus-border-color: hsl(197deg 71% 51%);
    --textbox-outline-color: hsl(214.3deg 31.8% 91.4%);

    padding: 0.5rem 0.75rem;
    border-radius: calc(0.5em - 2px);
    border: none;
    outline: 1px solid var(--textbox-outline-color);
    background-color: var(--textbox-bg);
    color: var(--textbox-text-color);

    &:focus {
      --textbox-outline-color: hsl(197deg 71% 51%);
    }

    @media (prefers-color-scheme: dark) {
      --textbox-bg: hsl(210deg 40% 10%);
      --textbox-text-color: white;
      --textbox-outline-color: transparent;
    }
  }
</style>
