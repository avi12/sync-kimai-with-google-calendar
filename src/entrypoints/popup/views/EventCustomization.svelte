<script lang="ts">
  import Card from "../components/Card.svelte";
  import { saveSettings, settings } from "../states.svelte.js";
  import Textbox from "@/entrypoints/popup/components/Textbox.svelte";

  const googleEventColors: Array<{ id: number; name: string; light: string; dark: string; }> = [
    { id: 11, name: "Tomato", light: "hsl(0,100%,42%)", dark: "hsl(11,69%,53%)" },
    { id: 4, name: "Flamingo", light: "hsl(5,70%,68%)", dark: "hsl(6,53%,66%)" },
    { id: 6, name: "Tangerine", light: "hsl(14,91%,54%)", dark: "hsl(15,75%,57%)" },
    { id: 5, name: "Banana", light: "hsl(44,92%,56%)", dark: "hsl(42,76%,61%)" },
    { id: 2, name: "Sage", light: "hsl(152,56%,46%)", dark: "hsl(148,37%,51%)" },
    { id: 10, name: "Basil", light: "hsl(149,84%,27%)", dark: "hsl(140,34%,43%)" },
    { id: 7, name: "Peacock", light: "hsl(200,97%,45%)", dark: "hsl(205,60%,56%)" },
    { id: 9, name: "Blueberry", light: "hsl(231,48%,48%)", dark: "hsl(237,41%,60%)" },
    { id: 1, name: "Lavender", light: "hsl(230,44%,64%)", dark: "hsl(232,34%,64%)" },
    { id: 3, name: "Grape", light: "hsl(287,65%,40%)", dark: "hsl(288,41%,54%)" },
    { id: 8, name: "Graphite", light: "hsl(0,0%,38%)", dark: "hsl(0,0%,49%)" },
    { id: 0, name: "Default (Calendar's color)", light: "hsl(217,89%,61%)", dark: "hsl(222,67%,64%)" }
  ];

  const selectedColor = $derived(googleEventColors.find(c => c.id === settings.eventColorId));
</script>

<Card>
  {#snippet header()}
    <h2>Step 4: Event Customization</h2>
  {/snippet}

  {#snippet content()}
    <div>
      <h3>Event Color</h3>
      <div class="color-radio-group">
        {#each googleEventColors as color (color.id)}
          <label class="color-radio-label" title={color.name}>
            <input type="radio" name="event-color" bind:group={settings.eventColorId} value={color.id}
              onchange={saveSettings}/>
            <span class="color-swatch" style:--light-color={color.light} style:--dark-color={color.dark}></span>
          </label>
        {/each}
      </div>
    </div>
    <div class="event-prefix-container">
      <label for="event-prefix">Event Title Prefix</label>
      <Textbox id="event-prefix" placeholder="e.g. [KIMAI]" type="text" bind:value={settings.eventPrefix}
        oninput={saveSettings}
        class="event-prefix"/>
    </div>

    {#if selectedColor}
      <div class="calendar-event-preview-label">Preview</div>
      <section class="calendar-event-preview" style:--light-color={selectedColor.light}
        style:--dark-color={selectedColor.dark}>
        <span style="font-weight: bold;">{settings.eventPrefix}Project name / Activity name</span>
        <span>09:00 – 10:00</span>
      </section>
    {/if}
  {/snippet}
</Card>

<style>
  .color-radio-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }

  .color-radio-label {
    position: relative;
    cursor: pointer;
  }

  .color-radio-label input[type="radio"] {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }

  .color-swatch {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid #fff;
    display: inline-block;
    box-shadow: 0 0 0 1px rgb(0 0 0 / 20%);
    background-color: var(--light-color);
  }

  @media (prefers-color-scheme: dark) {
    .color-swatch {
      background-color: var(--dark-color);
    }
  }

  .color-radio-label input[type="radio"]:checked + .color-swatch {
    box-shadow: 0 0 0 2px #007bff; /* Highlight for selected */
  }

  .event-prefix-container {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    margin-top: 1em;
  }

  .calendar-event-preview {
    display: flex;
    flex-direction: column;
    min-height: 2.8em;
    padding: 0.5em 0.5em 0.5em 0.9em;
    border-radius: 0.5em;
    color: white;
    position: relative;
    font-family: "Google Sans Text", "Google Sans", Helvetica, Arial, sans-serif;
    overflow: clip;
    background-color: var(--light-color);

    @media (prefers-color-scheme: dark) {
      background-color: var(--dark-color);
      color: black;
    }

    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      width: 4px;
      background-color: hsl(217deg 89% 61%);
    }
  }

  .calendar-event-preview-label {
    margin: 1em 0 0.5em;
  }
</style>
