<script lang="ts">
  import { googleUser, handleSignIn, kimaiCredentials, kimaiStatus, loadDynamicData, settings } from "./states.svelte";
  import EventCustomization from "./views/EventCustomization.svelte";
  import GoogleAuthComponent from "./views/GoogleAuth.svelte";
  import GoogleCalendarSettings from "./views/GoogleCalendarSettings.svelte";
  import KimaiConfig from "./views/KimaiConfig.svelte";
  import TodaysEvents from "./views/TodaysEvents.svelte";
  import { googleAuthStorage, googleUserStorage, kimaiAuthStorage, settingsStorage } from "@/lib/shared-storage";
  import type { GoogleAuth, GoogleUser, KimaiAuth, Settings } from "@/lib/types";

  interface Props {
    pAuthGoogle?: GoogleAuth | null;
    pUserGoogle?: GoogleUser | null;
    pAuthKimai?: KimaiAuth | null;
    pSettings?: Settings | null;
  }

  const { pAuthKimai, pAuthGoogle, pUserGoogle, pSettings }: Props = $props();

  if (pAuthGoogle) {
    googleUser.auth = pAuthGoogle;
  }
  if (pUserGoogle) {
    googleUser.user = pUserGoogle;
  }
  if (pAuthKimai) {
    kimaiCredentials.instanceUrl = pAuthKimai.instanceUrl;
  }
  if (pSettings) {
    if (pSettings.calendarId) {
      googleUser.calendarId = pSettings.calendarId;
    }

    if (pSettings.eventColorId) {
      settings.eventColorId = pSettings.eventColorId;
    }

    if (pSettings.eventPrefix) {
      settings.eventPrefix = pSettings.eventPrefix;
    }
  }

  if (pAuthGoogle || pUserGoogle || pAuthKimai || pSettings) {
    loadDynamicData();
  } else {
    Promise.all([
      googleAuthStorage.getValue(),
      googleUserStorage.getValue(),
      kimaiAuthStorage.getValue(),
      settingsStorage.getValue()
    ]).then(([googleAuth, user, kimaiAuth, settingsFromStorage]) => {
      googleUser.auth = googleAuth;
      googleUser.user = user;

      if (kimaiAuth) {
        kimaiCredentials.instanceUrl = kimaiAuth.instanceUrl;
      }

      if (settingsFromStorage) {
        if (settingsFromStorage.calendarId) {
          googleUser.calendarId = settingsFromStorage.calendarId;
        }

        if (settingsFromStorage.eventColorId) {
          settings.eventColorId = settingsFromStorage.eventColorId;
        }

        if (settingsFromStorage.eventPrefix) {
          settings.eventPrefix = settingsFromStorage.eventPrefix;
        }
      }

      loadDynamicData();
    });
  }
</script>

<header><h1>Kimai Calendar Sync</h1></header>

<GoogleAuthComponent/>

{#if kimaiStatus.status}
  <div class="card-content success">
    <p>{kimaiStatus.status}</p>
  </div>
{/if}

{#if kimaiStatus.showReauthenticationButton}
  <div class="card-content error">
    <p>Your Google session has expired. Please sign in again to continue.</p>
    <button onclick={handleSignIn}>Sign in with Google</button>
  </div>
{:else if googleUser.auth}
  <GoogleCalendarSettings/>
  {#if googleUser.calendarId}
    <KimaiConfig/>
    <EventCustomization/>
    <TodaysEvents/>
  {/if}
{/if}

<style>
  :root {
    --primary-color: #007bff;
    --text-color: #212529;
    --text-muted-color: #6c757d;
    --background-color: #fff;
    --border-color: #ced4da;
    --btn-text-color: #fff;
    --btn-outline-text-color: #007bff;
    --btn-outline-border-color: #ced4da;
    --card-description-color: #666;
    --user-email-color: #333;
    --connection-status-color: #666;
    --btn-bg-color: #007bff;
    --btn-outline-border: #ccc;
    --btn-outline-color: #333;

    @media (prefers-color-scheme: dark) {
      --text-color: hsl(0deg 0% 100%);
      --background-color: hsl(222deg 47% 11%);
      --card-description-color: #aaa;
      --user-email-color: #ddd;
      --connection-status-color: #aaa;
      --btn-bg-color: #007bff;
      --btn-outline-border: #555;
      --btn-outline-color: #ddd;
    }
  }

  :global {
    html {
      --bg-color-html: hsl(208deg 100% 97%);

      margin: 0;
      color-scheme: light dakr;
      color: var(--text-color);

      @media (prefers-color-scheme: dark) {
        --bg-color-html: hsl(222deg 47% 11%);
      }
    }

    body {
      font: max(1rem, 16px) Inter, Arial, sans-serif;
      background-color: var(--bg-color-html);
      margin: 0;
      width: 350px;
    }

    h1 {
      font-size: 1.25em;
      line-height: 1.75em;
      margin: 0;
    }

    h2 {
      font-size: 1.125em;
      line-height: 1.75em;
      margin: 0;
    }
  }

  header {
    margin: 1em;
  }
</style>
