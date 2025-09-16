<script lang="ts">
  import { slide } from "svelte/transition";
  import Card from "../components/Card.svelte";
  import { deleteEvent, googleUser } from "../states.svelte";
  import Button from "@/entrypoints/popup/components/Button.svelte";
  import { MessageType, sendMessage } from "@/lib/messaging";


  const error = $state("");

  const SyncStatusType = {
    IDLE: "idle",
    SYNCING: "syncing",
    SUCCESS: "success",
    ERROR: "error"
  } as const;
  type SyncStatus = typeof SyncStatusType[keyof typeof SyncStatusType];

  let syncStatus = $state<SyncStatus>(SyncStatusType.IDLE);

  function dateTimeToTimeString(dateTime: string | undefined) {
    if (!dateTime) {
      return "";
    }
    const date = new Date(dateTime);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  async function handleSync() {
    syncStatus = SyncStatusType.SYNCING;
    try {
      const result = await sendMessage(MessageType.SYNC_TODAYS_TIMESHEETS);
      if (result.success) {
        googleUser.createdEvents = result.payload.events;
        syncStatus = SyncStatusType.SUCCESS;
      } else {
        syncStatus = SyncStatusType.ERROR;
      }
    } catch (e) {
      console.error("Sync failed:", e);
      syncStatus = SyncStatusType.ERROR;
    }
  }
</script>

{#snippet noEvents()}
  <p>No events were created today</p>
{/snippet}

<Card>
  {#snippet header()}
    <h2>Today's Events</h2>
  {/snippet}

  {#snippet content()}
    <Button fullWidth variant="primary" disabled={syncStatus === SyncStatusType.SYNCING} onclick={handleSync}>
      <div class="sync-content">
        {#if syncStatus === SyncStatusType.SYNCING}
          Syncing
        {:else}
          Sync Today's Timesheets
        {/if}

        {#if syncStatus === SyncStatusType.SYNCING}
          <svg class="spinner" viewBox="0 0 50 50">
            <circle class="path" cx="25" cy="25" r="20" fill="none" stroke-width="5"></circle>
          </svg>
        {:else if syncStatus === SyncStatusType.SUCCESS}
          <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
            <circle class="checkmark__circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
        {:else if syncStatus === SyncStatusType.ERROR}
          <svg class="cross" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
            <circle class="cross__circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="cross__path cross__path--right" fill="none" d="M16,16 l20,20"/>
            <path class="cross__path cross__path--left" fill="none" d="M16,36 l20,-20"/>
          </svg>
        {/if}
      </div>
    </Button>
    {#if googleUser.createdEvents.length > 0}
      <ul>
        {#each googleUser.createdEvents as event (event.id)}
          <li transition:slide>
            <div class="event">
              <span class="summary">{event.summary}</span>
              <span class="time-range">{dateTimeToTimeString(event.start?.dateTime)}
                - {dateTimeToTimeString(event.end?.dateTime)}</span>
            </div>
            <a class="edit-icon" target="_blank" href={event.htmlLink} aria-label="Edit">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                class="lucide lucide-pencil">
                <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                <path d="M15 5l4 4"/>
              </svg>
            </a>
            <button disabled={syncStatus === SyncStatusType.SYNCING} class="delete-icon" onclick={() => {
              deleteEvent(event.id);
              syncStatus = SyncStatusType.IDLE;
            }} aria-label="Delete">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                class="lucide lucide-trash-2">
                <path d="M3 6h18"/>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                <line x1="10" x2="10" y1="11" y2="17"/>
                <line x1="14" x2="14" y1="11" y2="17"/>
              </svg>
            </button>
          </li>
        {/each}
      </ul>
    {:else if error !== ""}
      {#if error === "Not Found"}
        {@render noEvents()}
      {:else}
        <p>Error:</p>
        <div class="error">{error}</div>
      {/if}
    {:else}
      {@render noEvents()}
    {/if}
  {/snippet}
</Card>

<style>
  ul {
    list-style: none;
    padding: 0;
    margin: 10px 0 0;
  }

  li {
    display: flex;
    align-items: center;
    gap: 0.5em;
    padding: 0.5em;
    transition: background-color 300ms ease-in-out;

    &:hover {
      background-color: hsl(210deg 40% 96.1%);

      @media (prefers-color-scheme: dark) {
        background-color: hsl(217.2deg 32.6% 17.5% / 50%);
      }
    }

    &:not(:first-of-type) {
      padding-top: 0.5em;
    }

    &:not(:last-of-type) {
      padding-bottom: 0.5em;
      border-bottom: 1px solid lightgray;

      @media (prefers-color-scheme: dark) {
        border-bottom: 1px solid transparent;
      }
    }

    .event {
      flex: 1;
      display: flex;
      flex-direction: column;

      .time-range {
        --color: hsl(215.4deg 16.3% 46.9%);

        color: var(--color);

        @media (prefers-color-scheme: dark) {
          --color: hsl(215deg 20.2% 45.1%);
        }
      }
    }
  }

  .edit-icon {
    color: gray;
  }

  .delete-icon {
    color: red;
    background: none;
    border: none;
    cursor: pointer;
    padding: 10px;
  }

  .sync-content {
    display: flex;
    align-items: center;
    gap: 0.5em;
  }

  .spinner {
    animation: rotate 2s linear infinite;
    height: 1em;
    width: 1em;
  }

  .spinner .path {
    stroke: currentColor;
    stroke-linecap: round;
    animation: dash 1.5s ease-in-out infinite;
  }

  @keyframes rotate {
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes dash {
    0% {
      stroke-dasharray: 1, 150;
      stroke-dashoffset: 0;
    }
    50% {
      stroke-dasharray: 90, 150;
      stroke-dashoffset: -35;
    }
    100% {
      stroke-dasharray: 90, 15os;
      stroke-dashoffset: -124;
    }
  }

  .checkmark,
  .cross {
    width: 1em;
    height: 1em;
    border-radius: 50%;
    display: block;
    stroke-width: 2;
    stroke: #fff;
    stroke-miterlimit: 10;
    box-shadow: inset 0px 0px 0px #7ac142;
    animation: fill .4s ease-in-out .4s forwards, scale .3s ease-in-out .9s both;
  }

  .checkmark__circle {
    stroke-dasharray: 166;
    stroke-dashoffset: 166;
    stroke-width: 2;
    stroke-miterlimit: 10;
    stroke: #7ac142;
    fill: none;
    animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
  }

  .checkmark__check {
    transform-origin: 50% 50%;
    stroke-dasharray: 48;
    stroke-dashoffset: 48;
    animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
  }

  .cross__circle {
    stroke-dasharray: 166;
    stroke-dashoffset: 166;
    stroke-width: 2;
    stroke-miterlimit: 10;
    stroke: #f44336;
    fill: none;
    animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
  }

  .cross__path {
    transform-origin: 50% 50%;
    stroke-dasharray: 48;
    stroke-dashoffset: 48;
    stroke: #f44336;
    animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
  }

  @keyframes stroke {
    100% {
      stroke-dashoffset: 0;
    }
  }

  @keyframes fill {
    100% {
      box-shadow: inset 0px 0px 0px 30px #7ac142;
    }
  }

  @keyframes scale {
    0% {
      transform: scale(0);
    }
    100% {
      transform: scale(1);
    }
  }

  @keyframes fadeOut {
    0% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
</style>
