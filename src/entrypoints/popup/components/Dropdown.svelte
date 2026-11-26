<script lang="ts">
  type Option = {
    value: string;
    label: string;
  };

  interface Props {
    options: Option[];
    selectedValue: string;
    onchange: (_value: string) => void;
    placeholder?: string;
  }

  // eslint-disable-next-line prefer-const
  let { options, selectedValue = $bindable(), onchange, placeholder = "Select an option" }: Props = $props();

  let isOpen = $state(false);
  let focusedIndex = $state(-1);
  let rootEl: HTMLDivElement | undefined = $state();
  let listEl: HTMLUListElement | undefined = $state();
  let buttonEl: HTMLButtonElement | undefined = $state();

  const listId = "dropdown-menu-" + Math.random().toString(36).slice(2, 11);

  function toSafeId(value: string) {
    return value.replace(/[^a-zA-Z0-9-_]/g, "_");
  }

  $effect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (rootEl && !rootEl.contains(e.target as Node)) {
        isOpen = false;
      }
    };
    document.addEventListener("click", handleOutsideClick, { capture: true });
    return () => document.removeEventListener("click", handleOutsideClick, { capture: true });
  });

  $effect(() => {
    if (isOpen) {
      const selected = options.findIndex(o => o.value === selectedValue);
      focusedIndex = selected === -1 ? 0 : selected;
    }
  });

  $effect(() => {
    if (isOpen && focusedIndex > -1 && listEl) {
      const el = listEl.querySelector<HTMLLIElement>(`#option-${toSafeId(options[focusedIndex].value)}`);
      el?.scrollIntoView({ block: "nearest" });
    }
  });

  function closeDropdown() {
    isOpen = false;
  }

  function selectOption(option: Option) {
    selectedValue = option.value;
    onchange(option.value);
    closeDropdown();
    buttonEl?.focus();
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        isOpen = true;
      }
      return;
    }

    switch (event.key) {
      case "Escape":
        closeDropdown();
        buttonEl?.focus();
        break;
      case "ArrowDown":
        event.preventDefault();
        focusedIndex = (focusedIndex + 1) % options.length;
        break;
      case "ArrowUp":
        event.preventDefault();
        focusedIndex = (focusedIndex - 1 + options.length) % options.length;
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (focusedIndex !== -1) {
          selectOption(options[focusedIndex]);
        }
        break;
      case "Tab":
        closeDropdown();
        break;
    }
  }

  function handleOptionKeydown(event: KeyboardEvent, option: Option) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectOption(option);
    }
  }
</script>

<div
  aria-controls={listId}
  aria-expanded={isOpen}
  aria-haspopup="listbox"
  bind:this={rootEl}
  class="dropdown"
  onkeydown={handleKeydown}
  role="combobox"
  tabindex="0"
>
  <button
    aria-expanded={isOpen}
    bind:this={buttonEl}
    class="dropdown-toggle"
    onclick={() => isOpen = !isOpen}
    tabindex="-1"
    type="button"
  >
    {options.find(o => o.value === selectedValue)?.label || placeholder}
    <svg aria-hidden="true" class="arrow" stroke="currentColor" stroke-linecap="round"
      stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"
      width="24" xmlns="http://www.w3.org/2000/svg">
      <path d="m6 9 6 6 6-6"></path>
    </svg>
  </button>

  {#if isOpen}
    <ul
      bind:this={listEl}
      class="dropdown-menu"
      role="listbox"
      id={listId}
      tabindex="-1"
      aria-activedescendant={focusedIndex !== -1 ? `option-${toSafeId(options[focusedIndex].value)}` : undefined}
    >
      {#each options as option, index (option.value)}
        <li
          id={`option-${toSafeId(option.value)}`}
          role="option"
          class="dropdown-item"
          class:focused={index === focusedIndex}
          class:selected={selectedValue === option.value}
          aria-selected={selectedValue === option.value}
          onmouseenter={() => (focusedIndex = index)}
          onclick={() => selectOption(option)}
          onkeydown={e => handleOptionKeydown(e, option)}
          tabindex="-1"
        >
          {option.label}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .dropdown {
    position: relative;
    display: inline-block;
    margin-bottom: 1rem;
    width: 100%;

    &:focus-within {
      outline: 2px solid var(--primary-color, #007bff);
      outline-offset: 2px;
      border-radius: 6px;
    }
  }

  .dropdown-toggle {
    --bg-color: hsl(208deg 100% 97%);

    display: flex;
    color: var(--text-color);
    justify-content: space-between;
    align-items: center;
    background-color: var(--bg-color);
    padding: 0.75rem 1.5rem;
    width: 100%;
    font-size: 1em;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    text-align: left;

    .arrow {
      width: 1em;
      opacity: 0.5;
      transition: transform 0.2s ease;
    }

    &[aria-expanded="true"] .arrow {
      transform: rotate(180deg);
    }

    @media (prefers-color-scheme: dark) {
      --bg-color: hsl(222deg 47% 11%);
    }
  }

  .dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 1;
    background-color: var(--bg-color);
    overflow-y: auto;
    list-style: none;
    padding: 0.5rem 0;
    margin: 0.125rem 0 0;
    border: 1px solid rgb(0 0 0 / 15%);
    border-radius: 6px;


    @media (prefers-color-scheme: dark) {
      outline: 1px solid hsl(0deg 8% 53%);
    }
  }

  .dropdown-item {
    padding: 0.5rem 1.25rem;
    color: var(--color);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    outline: none;
  }

  .dropdown-item.focused {
    --bg-color-item: hsl(217.2deg 100% 97%);
    --color: hsl(0deg 0% 10%);

    background-color: var(--bg-color-item);
    color: var(--color);

    @media (prefers-color-scheme: dark) {
      --bg-color-item: hsl(217.2deg 32.6% 17.5%);
      --color: white;
    }
  }

  .dropdown-item.selected {
    font-weight: bold;
  }
</style>
