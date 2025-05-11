<script lang="ts">
  import { browser } from "wxt/browser";
  // signInWithGoogle and signOut are no longer imported directly, actions are messaged to background
  import { syncTimeEntries } from "@/services/syncService";
  import { authState, googleCalendarConfig, kimaiCredentials, timeEntries, type TimeEntry } from "@/storage";
  import "./App.css";

  // Reactive state
  let isAuthenticated = $state(false);
  let kimaiConnected = $state(false);
  let googleCalendarConnected = $state(false);
  let entries = $state<TimeEntry[]>([]);
  let loading = $state(true);
  let error = $state("");

  // Use $effect to load data and update reactively
  $effect(() => {
    const loadAuthState = async () => {
      const state = await authState.getValue();
      isAuthenticated = state.isAuthenticated;
    };

    const loadKimaiState = async () => {
      const creds = await kimaiCredentials.getValue();
      kimaiConnected = !!creds.isValidated;
    };

    const loadGoogleCalendarState = async () => {
      const config = await googleCalendarConfig.getValue();
      googleCalendarConnected = !!config.calendarId;
    };

    const loadAllEntries = async () => {
      entries = await timeEntries.getValue();
    };

    const initialLoad = async () => {
      try {
        loading = true;
        error = "";
        await Promise.all([
          loadAuthState(),
          loadKimaiState(),
          loadGoogleCalendarState(),
          loadAllEntries()
        ]);
      } catch (err) {
        console.error("Error loading data:", err);
        error = err instanceof Error ? err.message : "Unknown error during initial load";
      } finally {
        loading = false;
      }
    };

    // Call the async function
    void initialLoad();

    // Define expected message types from background script
    interface AuthStateChangedMessage {
      type: "AUTH_STATE_CHANGED";
      isAuthenticated: boolean;
      error?: string;
    }

    interface KimaiCredentialsChangedMessage {
      type: "KIMAI_CREDENTIALS_CHANGED";
    }

    // Potentially others like SYNC_COMPLETED, etc.
    type BackgroundPopupMessage = AuthStateChangedMessage | KimaiCredentialsChangedMessage;


    // Listen for messages from background script
    const messageListener = (message: BackgroundPopupMessage) => {
      if (message.type === "AUTH_STATE_CHANGED") {
        console.log("Popup: AUTH_STATE_CHANGED received", message.isAuthenticated);
        isAuthenticated = message.isAuthenticated;
        // If user just signed in, maybe refresh entries or other dependent data
        if (isAuthenticated) {
          void loadAllEntries(); // Refresh entries on sign-in
        }
      } else if (message.type === "KIMAI_CREDENTIALS_CHANGED") {
        console.log("Popup: KIMAI_CREDENTIALS_CHANGED received, reloading Kimai state.");
        void loadKimaiState();
      }
      // Add other message types as needed, e.g., for sync status updates
    };

    browser.runtime.onMessage.addListener(messageListener);

    // Cleanup listener
    return () => {
      browser.runtime.onMessage.removeListener(messageListener);
    };
  });


  async function handleSignIn() {
    try {
      loading = true;
      error = ""; // Clear previous errors
      await browser.runtime.sendMessage({ type: "INITIATE_SIGN_IN" });
      // The UI will update based on authState changes triggered by the background script
    } catch (err) {
      console.error("Error sending INITIATE_SIGN_IN message:", err);
      error = err instanceof Error ? err.message : "Failed to initiate sign in";
    } finally {
      // loading state might be better managed by listening to auth events
      // For now, let's assume the background script will eventually trigger an authState update
    }
  }

  async function handleSignOut() {
    try {
      loading = true;
      error = ""; // Clear previous errors
      // Assuming signOut can also be messaged, or authService.signOut directly clears storage and notifies
      // For consistency, let's message it too.
      await browser.runtime.sendMessage({ type: "INITIATE_SIGN_OUT" });
    } catch (err) {
      console.error("Error sending INITIATE_SIGN_OUT message:", err);
      error = err instanceof Error ? err.message : "Failed to initiate sign out";
    } finally {
      // loading state will be updated by authState changes
    }
  }

  async function handleSync() {
    try {
      loading = true;
      await syncTimeEntries();
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to sync time entries";
    } finally {
      loading = false;
    }
  }

  function formatDate(dateString: string): string {
    if (!dateString) {
      return "";
    }
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  function formatDuration(seconds: number | null): string {
    if (seconds === null) {
      return "";
    }
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
</script>

<main class="popup">
  <h1 class="popup__title">Kimai Google Calendar Sync</h1>

  {#if loading}
    <div class="popup__message popup__message--loading">Loading...</div>
  {:else if error}
    <div class="popup__message popup__message--error">{error}</div>
  {:else}
    <div class="popup__section">
      <div class="popup__status">
        <div class="popup__status-indicator" class:popup__status-indicator--connected={isAuthenticated} class:popup__status-indicator--disconnected={!isAuthenticated}></div>
        <span class="popup__status-text">Google Account: {isAuthenticated ? "Connected" : "Disconnected"}</span>
      </div>
      <div class="popup__status">
        <div class="popup__status-indicator" class:popup__status-indicator--connected={kimaiConnected} class:popup__status-indicator--disconnected={!kimaiConnected}></div>
        <span class="popup__status-text">Kimai: {kimaiConnected ? "Connected" : "Disconnected"}</span>
      </div>
      <div class="popup__status">
        <div class="popup__status-indicator" class:popup__status-indicator--connected={googleCalendarConnected}
             class:popup__status-indicator--disconnected={!googleCalendarConnected}></div>
        <span class="popup__status-text">Google Calendar: {googleCalendarConnected ? "Connected" : "Disconnected"}</span>
      </div>
    </div>

    <div class="popup__section popup__section--actions">
      {#if isAuthenticated}
        <button class="popup__button popup__button--sign-out" onclick={handleSignOut}>Sign Out</button>
      {:else}
        <button class="popup__button popup__button--sign-in" onclick={handleSignIn}>Sign In with Google</button>
      {/if}

      <button class="popup__button popup__button--settings" onclick={() => browser.runtime.openOptionsPage()}>Settings</button>
      <button class="popup__button popup__button--sync" onclick={handleSync} disabled={!isAuthenticated || !kimaiConnected || !googleCalendarConnected}>
        Sync Now
      </button>
    </div>

    <div class="popup__section popup__section--entries">
      <h2 class="popup__section-title">Recent Time Entries</h2>
      {#if entries.length === 0}
        <div class="popup__entries-empty">No time entries found.</div>
      {:else}
        {#each entries as entry (entry.id)}
          <div class="popup__entry">
            <div class="popup__entry-project">{entry.project}</div>
            <div class="popup__entry-time">
              {formatDate(entry.startTime)} - {entry.endTime ? formatDate(entry.endTime) : "In Progress"}
              {#if entry.duration !== null}
                <span class="popup__entry-duration">({formatDuration(entry.duration)})</span>
              {/if}
            </div>
            {#if entry.description}
              <div class="popup__entry-description">{entry.description}</div>
            {/if}
            <div class="popup__entry-sync-status" class:popup__entry-sync-status--synced={entry.synced} class:popup__entry-sync-status--not-synced={!entry.synced}>
              {entry.synced ? "Synced to Google Calendar" : "Not synced"}
            </div>
          </div>
        {/each}
      {/if}
    </div>
  {/if}
</main>
