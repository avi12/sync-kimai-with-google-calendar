<script lang="ts">
  import { onMount } from "svelte";
  import { status } from "@/lib/content-script-status.svelte";
  import { Status } from "@/lib/kimai/status";
  import { getActiveTimesheet, getActivityById, getProjectById, getTimesheets } from "@/lib/kimai-api";
  import { MessageType, sendMessage } from "@/lib/messaging";

  const showReauthenticationButton = $state<boolean>(false);

  interface Props {
    elUl: HTMLElement
  }

  const { elUl }: Props = $props();

  async function isRefreshTokenVerified(): Promise<boolean> {
    const response = await sendMessage(MessageType.VERIFY_GOOGLE_TOKEN);
    if (!response) {
      return false;
    }
    const elStop = isCurrentlyTracking();
    status.value = elStop ? Status.TRACKING : Status.READY;
    return true;
  }

  async function reauthenticate() {
    status.value = Status.PROCESSING;
    const response = await sendMessage(MessageType.GOOGLE_AUTHENTICATION);
    if (!response) {
      status.value = Status.ERROR;
      return;
    }

    if (!(await isRefreshTokenVerified())) {
      status.value = Status.RE_AUTH_GOOGLE;
    }
  }

  function isCurrentlyTracking() {
    const elStop = elUl.querySelector("a[href*=stop]");
    if (!elStop) {
      return false;
    }
    const elStopContainer = elStop!.closest("li");
    if (!elStopContainer) {
      return false;
    }
    const { display } = getComputedStyle(elStopContainer);
    return display !== "none";
  }

  function isCreateButtonVisible() {
    const elCreate = elUl.querySelector("a[href*=create]");
    if (!elCreate) {
      return false;
    }
    const elCreateContainer = elCreate!.closest("li");
    if (!elCreateContainer) {
      return false;
    }
    const { display } = getComputedStyle(elCreateContainer);
    return display !== "none";
  }

  async function processStoppedTimesheet() {
    status.value = Status.PROCESSING;
    const timesheets = await getTimesheets({ size: "1", order: "DESC" });
    if (timesheets.length === 0) {
      return;
    }

    const [project, activity] = await Promise.all([
      getProjectById(timesheets[0].project),
      getActivityById(timesheets[0].activity)
    ]);

    const result = await sendMessage(MessageType.CREATE_CALENDAR_EVENT, {
      timesheet: timesheets[0],
      project,
      activity
    });

    if (result.success) {
      status.value = Status.SYNCED;
      return;
    }

    status.value = Status.ERROR;
    console.log("Error creating calendar event:", result.error);
  }

  document.addEventListener("submit", async e => {
    const elForm = e.target as HTMLFormElement;
    const url = new URL(elForm.action);
    if (!url.pathname.endsWith("/create")) {
      return;
    }

    const activeTimesheet = await getActiveTimesheet();
    if (!activeTimesheet) {
      await processStoppedTimesheet();
    }
  }, { capture: true });

  onMount(() => {
    let isPreviousStopButtonVisible: boolean; // Declare here

    (async () => {
      try {
        const tokenResponse = await sendMessage(MessageType.VERIFY_GOOGLE_TOKEN);
        const isTokenValid = tokenResponse.success;
        if (!isTokenValid) {
          status.value = Status.RE_AUTH_GOOGLE;
        }
      } catch {
        status.value = Status.ERROR;
      }

      isPreviousStopButtonVisible = isCurrentlyTracking(); // Assign value here

      if (isPreviousStopButtonVisible) {
        status.value = Status.TRACKING;
      }
    })();

    const handleStopButtonChange = async () => {
      const isCurrentStopButtonVisible = isCurrentlyTracking();

      if (isPreviousStopButtonVisible && !isCurrentStopButtonVisible && status.value !== Status.PROCESSING) {
        await processStoppedTimesheet();
      }

      if (isCurrentStopButtonVisible) {
        status.value = Status.TRACKING;
      }

      isPreviousStopButtonVisible = isCurrentStopButtonVisible;
    };

    const isCreateButtonVisibleInitially = isCreateButtonVisible();
    const handleCreateButtonChange = async () => {
      const isCreateButtonVisibleNow = isCreateButtonVisible();
      const isReady = isCreateButtonVisibleNow &&
        isCreateButtonVisibleInitially &&
        status.value !== Status.TRACKING &&
        !(status.value === Status.SYNCED || status.value === Status.RE_AUTH_GOOGLE || status.value === Status.ERROR || status.value === Status.CONTEXT_DESTROYED);
      if (isReady) {
        status.value = Status.READY;
      }
    };

    const elStopContainer = elUl.querySelector("a[href*=stop]")?.closest("li");
    const elCreateContainer = elUl.querySelector("a[href*=create]")?.closest("li");

    let stopButtonObserver: MutationObserver | null = null;
    let createButtonObserver: MutationObserver | null = null;

    if (elStopContainer) {
      stopButtonObserver = new MutationObserver(handleStopButtonChange);
      stopButtonObserver.observe(elStopContainer, { attributes: true, attributeFilter: ["style"] });
    }

    if (elCreateContainer) {
      createButtonObserver = new MutationObserver(handleCreateButtonChange);
      createButtonObserver.observe(elCreateContainer, { attributes: true, attributeFilter: ["style"] });
    }

    setInterval(async () => {
      try {
        await sendMessage(MessageType.HEALTH_CHECK);
      } catch{
        status.value = Status.CONTEXT_DESTROYED;
      }
    }, 100);

    return () => {
      stopButtonObserver?.disconnect();
      createButtonObserver?.disconnect();
    };
  });
</script>

<main>
  {#if showReauthenticationButton}
    <button onclick={reauthenticate}>
      Re-authenticate
    </button>
  {/if}
  {#if status.value === Status.CONTEXT_DESTROYED}
    <div class="status-message">
      Context invalidated: <button onclick={() => location.reload()}>Reload</button>
    </div>
  {:else if status.value === Status.SYNCED}
    <div class="status-icon synced">
      <svg class="checkmark" viewBox="0 0 24 24">
        <path class="checkmark-path" fill="none" stroke="currentColor" stroke-width="2"
          d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
      </svg>
      <span>Synced</span>
    </div>
  {:else if status.value === Status.RE_AUTH_GOOGLE}
    <div class="status-icon reauth">
      <svg class="key-icon" viewBox="0 0 24 24">
        <path fill="currentColor"
          d="M7 10h-2v2h2v-2zm0 4h-2v2h2v-2zm0-8h-2v2h2V6zm10 0h-2v2h2V6zm0 4h-2v2h2v-2zm0 4h-2v2h2v-2zm-5 0h-2v2h2v-2zm0-4h-2v2h2v-2zm0-8h-2v2h2V6zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
      </svg>
      <span>Login</span>
    </div>
  {:else if status.value === Status.ERROR}
    <div class="status-icon error">
      <svg class="error-icon" viewBox="0 0 24 24">
        <path fill="currentColor"
          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
      </svg>
      <span>Error</span>
    </div>

  {:else if status.value === Status.READY}
    <div class="status-icon ready">
      <svg class="ready-icon" viewBox="0 0 24 24">
        <path fill="currentColor"
          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
      Ready to track
    </div>
  {:else if status.value === Status.TRACKING}
    <div class="status-icon tracking">
      <svg class="timer-icon" viewBox="0 0 24 24">
        <path fill="currentColor"
          d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
      </svg>
      <span>Tracking</span>
    </div>
  {:else if status.value === Status.PROCESSING}
    <div class="status-icon loading">
      <svg class="spinner" viewBox="0 0 50 50">
        <circle class="path" cx="25" cy="25" r="20" fill="none" stroke-width="5"></circle>
      </svg>
      <span>Processing</span>
    </div>
  {/if}
</main>

<style>
  :global {
    body {
      margin: 0;
    }

    html {
      font-size: 12px;
      margin-inline-end: 2em;
    }

    svg {
      width: 1.5em;
      height: 1.5em;
      fill: white;
    }

    path {
      stroke-width: 2px;
    }
  }

  main {
    font: 1.2em Inter, sans-serif;
    text-transform: uppercase;
    color: white;
    display: flex;
    align-items: center;
    gap: 0.5em;
  }

  .status-message {
    display: flex;
    align-items: flex-start;
    gap: 0.5em;

    button {
      border: none;
      background-color: hsl(356deg 100% 51%);
      color: white;
      cursor: pointer;
      font: inherit;
    }
  }

  .status-icon {
    display: inline-flex;
    align-items: center;
    gap: 0.5em;
  }

  .spinner {
    animation: rotate 2s linear infinite;

    .path {
      stroke: var(--color-loading, #3498db);
      stroke-linecap: round;
      animation: dash 1.5s ease-in-out infinite;
    }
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
      stroke-dasharray: 90, 150;
      stroke-dashoffset: -124;
    }
  }

  .checkmark {
    color: var(--color-success, #28a745);

    .checkmark-path {
      stroke-dasharray: 1000;
      stroke-dashoffset: 1000;
      animation: draw-checkmark 0.6s ease-in-out forwards;
    }
  }

  @keyframes draw-checkmark {
    to {
      stroke-dashoffset: 0;
    }
  }

  .key-icon {
    animation: flash 1.5s infinite alternate;
  }

  @keyframes flash {
    0% {
      opacity: 0.5;
    }

    100% {
      opacity: 1;
    }
  }

  .error-icon {
    color: var(--color-error, #dc3545);
    animation: shake 0.5s ease-in-out infinite alternate;
  }

  @keyframes shake {
    0% {
      transform: translateX(0);
    }

    25% {
      transform: translateX(-2px);
    }

    50% {
      transform: translateX(2px);
    }

    75% {
      transform: translateX(-2px);
    }

    100% {
      transform: translateX(0);
    }
  }


  @keyframes pulse-ready {
    0% {
      transform: scale(1);
      opacity: 0.8;
    }

    50% {
      transform: scale(1.05);
      opacity: 1;
    }

    100% {
      transform: scale(1);
      opacity: 0.8;
    }
  }

  .timer-icon {
    animation: spin-timer 2s linear infinite;
  }

  @keyframes spin-timer {
    0% {
      transform: rotate(0deg);
    }

    100% {
      transform: rotate(360deg);
    }
  }
</style>
