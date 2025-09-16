<script lang="ts">
  import Card from "../components/Card.svelte";
  import Dropdown from "../components/Dropdown.svelte";
  import { googleUser, saveSettings } from "../states.svelte.js";

  const calendarOptions = $derived(googleUser.calendars.map(calendar => ({
    value: calendar.id,
    label: calendar.summary
  })));

  function handleCalendarChange(value: string) {
    googleUser.calendarId = value;
    saveSettings();
  }
</script>

<Card>
  {#snippet header()}
    <h2>Step 2: Select a Calendar</h2>
  {/snippet}

  {#snippet content()}
    <div class="calendar-selection">
      <Dropdown
        placeholder="Select a calendar"
        options={calendarOptions}
        bind:selectedValue={googleUser.calendarId}
        onchange={handleCalendarChange}
      />
    </div>
  {/snippet}
</Card>

<style>
  .calendar-selection {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    margin-top: 1em;
  }
</style>
