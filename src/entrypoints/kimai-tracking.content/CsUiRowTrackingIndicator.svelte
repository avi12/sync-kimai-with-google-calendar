<script lang="ts">
  import CsUiTrackingSpinner from "@/lib/CsUiTrackingSpinner.svelte";
  import { statusMultiple } from "@/lib/content-script-utils.svelte.js";
  import { Status } from "@/lib/kimai/status";

  interface Props {
    timesheetId: string;
  }

  const { timesheetId }: Props = $props();

  const currentStatus = $derived(statusMultiple.value[timesheetId] || Status.READY);
</script>

<span class="kimai-row-indicator" data-timesheet-id={timesheetId} data-status={currentStatus}>
  {#if currentStatus === Status.TRACKING}
    <CsUiTrackingSpinner size={16} />
  {:else if currentStatus === Status.PROCESSING}
    <svg class="spinner" viewBox="0 0 50 50" role="img" aria-label="Processing">
      <circle class="path" cx="25" cy="25" r="20" fill="none" stroke-width="5"/>
    </svg>
  {/if}
  <span class="label">{currentStatus}</span>
</span>

<style>
  :global {
    body{
      font: 1em Inter, Arial, sans-serif;
      margin: 0;
      color-scheme: light dark;
    }
  }

  .kimai-row-indicator {
    display: inline-flex;
    align-items: center;
    gap: 0.5em;
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    text-transform: uppercase;
    border-radius: 4px;
    padding: 4px 6px;
    transition: all 0.2s ease-in-out;

    &[data-status="TRACKING"] {
      background-color: #e0f7fa;
      color: #00796b;
    }

    &[data-status="PROCESSING"] {
      background-color: #fff3e0;
      color: #ef6c00;
    }

    &[data-status="SYNCED"] {
      background-color: #e8f5e9;
      color: #2e7d32;
    }

    &[data-status="ERROR"] {
      background-color: #ffebee;
      color: #c62828;
    }

    .spinner {
      animation: spin 1.5s linear infinite;
      width: 12px;
      height: 12px;

      .path {
        stroke: currentcolor;
        stroke-linecap: round;
        animation: dash 1.5s ease-in-out infinite;
      }
    }
  }

  @keyframes spin {
    to {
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
</style>
