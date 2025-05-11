<script lang="ts">
  import { browser } from "wxt/browser";
  import { getPrimaryCalendarId } from "@/services/googleCalendarService";
  import { kimaiCredentials, googleCalendarConfig } from "@/storage";
  import "./App.css";

  // Kimai credentials
  let instanceUrl = $state("");
  let username = $state("");
  let password = $state("");
  let kimaiIsValidated = $state(false);

  // Google Calendar config
  let calendarId = $state("");
  let syncEnabled = $state(false);
  let eventColorId = $state<string | undefined>(undefined);

  const googleEventColors = [
    { id: undefined, name: "Default (Calendar's color)", hex: "#039be5" }, // Default blueish color often used by Google
    { id: "1", name: "Lavender", hex: "#7986cb" },
    { id: "2", name: "Sage", hex: "#33b679" },
    { id: "3", name: "Grape", hex: "#8e24aa" },
    { id: "4", name: "Flamingo", hex: "#e67c73" },
    { id: "5", name: "Banana", hex: "#f6c026" },
    { id: "6", name: "Tangerine", hex: "#f5511d" },
    { id: "7", name: "Peacock", hex: "#039be5" },
    { id: "8", name: "Graphite", hex: "#616161" },
    { id: "9", name: "Blueberry", hex: "#3f51b5" },
    { id: "10", name: "Basil", hex: "#0b8043" },
    { id: "11", name: "Tomato", hex: "#d60000" }
  ];

  // UI state
  let loading = $state(true);
  let kimaiStatus = $state("");
  let kimaiError = $state("");
  let googleStatus = $state("");
  let googleError = $state("");

  function getContrastColor(hexcolor: string | undefined): string {
    if (!hexcolor) {return "black";} // Default text color if hex is undefined
    // Ensure hexcolor is a string and remove # if present
    const hex = String(hexcolor).replace("#", "");
    if (hex.length !== 6) {return "black";} // Invalid hex length

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    // http://www.w3.org/TR/AERT#color-contrast
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 128 ? "black" : "white";
  }

  $effect(() => {
    // Use a non-async function for $effect
    const loadKimaiSettings = async () => {
      const creds = await kimaiCredentials.getValue();
      instanceUrl = creds.instanceUrl || "";
      username = creds.username || "";
      password = creds.password || ""; // Note: Password is not re-filled for security, but can be re-saved.
      console.log("password", password);
      kimaiIsValidated = creds.isValidated || false;
      if (creds.lastValidationError) {
        kimaiError = `Previous error: ${creds.lastValidationError}`;
      } else if (kimaiIsValidated) {
        kimaiStatus = "Credentials are valid.";
      }
    };

    const loadGoogleSettings = async () => {
      const config = await googleCalendarConfig.getValue();
      calendarId = config.calendarId || "";
      syncEnabled = config.syncEnabled ?? false;
      eventColorId = config.eventColorId; // Load eventColorId
    };

    const initializeSettings = async () => {
      try {
        loading = true;
        await loadKimaiSettings();
        await loadGoogleSettings();
        loading = false;
      } catch (err) {
        console.error("Error loading settings:", err);
        if (err instanceof Error) {
          kimaiError = `Error loading settings: ${err.message}`; // Show general error if loading fails
        } else {
          kimaiError = "An unknown error occurred while loading settings.";
        }
        loading = false;
      }
    };

    // Call the async function
    void initializeSettings();

    interface KimaiConnectionStatusMessage {
      type: "KIMAI_CONNECTION_STATUS";
      payload: {
        success: boolean;
        error?: string;
        message?: string;
      };
    }

    interface KimaiCredentialsChangedMessage {
      type: "KIMAI_CREDENTIALS_CHANGED";
    }

    type BackgroundMessage = KimaiConnectionStatusMessage | KimaiCredentialsChangedMessage;

    const messageListener = (message: BackgroundMessage) => {
      if (message.type === "KIMAI_CONNECTION_STATUS") {
        const { success, error: connError, message: connMessage } = message.payload;
        if (success) {
          kimaiStatus = connMessage || "Connection successful!";
          kimaiError = "";
          kimaiIsValidated = true;
        } else {
          kimaiError = connError || "Connection failed.";
          kimaiStatus = "";
          kimaiIsValidated = false;
        }
        // Clear status after 3 seconds
        setTimeout(() => {
          kimaiStatus = "";
          // kimaiError = ""; // Keep error until next action
        }, 3000);
      } else if (message.type === "KIMAI_CREDENTIALS_CHANGED") {
        // Reload Kimai settings to reflect changes (e.g. validation status)
        console.log("Options: KIMAI_CREDENTIALS_CHANGED received, reloading Kimai settings.");
        void loadKimaiSettings();
      }
    };

    browser.runtime.onMessage.addListener(messageListener);

    // Cleanup listener when component is destroyed
    return () => {
      browser.runtime.onMessage.removeListener(messageListener);
    };
  });

  async function saveKimaiCredentials() {
    try {
      kimaiStatus = "Saving...";
      kimaiError = "";

      await browser.runtime.sendMessage({
        type: "SAVE_KIMAI_CREDENTIALS",
        payload: { instanceUrl, username, password }
      });
      // Password field should be cleared after attempting to save for security.
      // The user will be notified by KIMAI_CREDENTIALS_CHANGED if successful.
      // Or by KIMAI_CONNECTION_STATUS if a test is run.
      kimaiStatus = "Save request sent. Test connection to verify.";
      // Clear status after 3 seconds
      setTimeout(() => {
        kimaiStatus = "";
      }, 3000);
    } catch (err) {
      kimaiError = err instanceof Error ? err.message : "Failed to send save request";
      kimaiStatus = "";
    }
  }

  async function testKimaiConnection() {
    try {
      kimaiStatus = "Testing connection...";
      kimaiError = "";

      // Ensure current values are sent if user typed but didn't hit save yet.
      // Background script will first save, then test.
      // However, it's better UX to have them save explicitly first.
      // For now, let's assume they saved or the values in fields are what they want to test.
      await browser.runtime.sendMessage({
        type: "TEST_KIMAI_CONNECTION"
        // No payload needed, background script uses stored credentials
      });
      // UI will be updated by KIMAI_CONNECTION_STATUS message
    } catch (err) {
      kimaiError = err instanceof Error ? err.message : "Failed to send test connection request";
      kimaiStatus = "";
    }
  }

  async function saveGoogleCalendarConfig() {
    try {
      googleStatus = "Saving...";
      googleError = "";

      await googleCalendarConfig.setValue({
        calendarId,
        syncEnabled,
        eventColorId // Save eventColorId
      });

      googleStatus = "Saved successfully!";

      // Clear status after 3 seconds
      setTimeout(() => {
        googleStatus = "";
      }, 3000);
    } catch (err) {
      googleError = err instanceof Error ? err.message : "Failed to save configuration";
      googleStatus = "";
    }
  }

  async function getPrimaryCalendar() {
    try {
      googleStatus = "Getting primary calendar...";
      googleError = "";

      const primaryCalendarId = await getPrimaryCalendarId();
      calendarId = primaryCalendarId || "";

      // Save the calendar ID
      await googleCalendarConfig.setValue({
        calendarId,
        syncEnabled,
        eventColorId // Persist eventColorId when primary calendar is set
      });

      googleStatus = "Primary calendar set!";

      // Clear status after 3 seconds
      setTimeout(() => {
        googleStatus = "";
      }, 3000);
    } catch (err) {
      googleError = err instanceof Error ? err.message : "Failed to get primary calendar";
      googleStatus = "";
    }
  }
</script>

<main class="options-page">
  <h1 class="options-page__title">Kimai Google Calendar Sync - Options</h1>

  {#if loading}
    <div class="options-page__loading-message">Loading settings...</div>
  {:else}
    <section class="options-page__section options-page__section--kimai">
      <h2 class="options-page__section-title">Kimai Configuration</h2>
      {#if kimaiIsValidated}
        <div class="options-page__status options-page__status--success">Kimai connection is valid.</div>
      {:else if kimaiError && kimaiError.startsWith("Previous error:")}
        <div class="options-page__status options-page__status--error">{kimaiError}</div>
      {/if}

      <div class="options-page__form-group">
        <label class="options-page__label" for="instanceUrl">Kimai Instance URL</label>
        <input
          class="options-page__input"
          type="text"
          id="instanceUrl"
          bind:value={instanceUrl}
          placeholder="https://your-kimai-instance.com"
        />
      </div>

      <div class="options-page__form-group">
        <label class="options-page__label" for="username">Username</label>
        <input
          class="options-page__input"
          type="text"
          id="username"
          bind:value={username}
          placeholder="Your Kimai username"
        />
      </div>

      <div class="options-page__form-group">
        <label class="options-page__label" for="password">API Password (leave blank to keep current)</label>
        <input
          class="options-page__input options-page__input--password"
          type="password"
          id="password"
          bind:value={password}
          placeholder="Enter new API password"
        />
      </div>

      <div class="options-page__actions">
        <button class="options-page__button options-page__button--save-kimai" onclick={saveKimaiCredentials}>Save Credentials</button>
        <button class="options-page__button options-page__button--test-kimai" onclick={testKimaiConnection} disabled={!instanceUrl || !username}>Test Connection</button>
      </div>

      {#if kimaiStatus && !kimaiIsValidated && !kimaiError.startsWith("Previous error:")}
        <div class="options-page__status options-page__status--success">{kimaiStatus}</div>
      {/if}

      {#if kimaiError && !kimaiError.startsWith("Previous error:")}
        <div class="options-page__status options-page__status--error">{kimaiError}</div>
      {/if}
    </section>

    <section class="options-page__section options-page__section--google">
      <h2 class="options-page__section-title">Google Calendar Configuration</h2>

      <div class="options-page__form-group">
        <label class="options-page__label" for="calendarId">Calendar ID</label>
        <input
          class="options-page__input"
          type="text"
          id="calendarId"
          bind:value={calendarId}
          placeholder="your.email@gmail.com"
        />
      </div>

      <div class="options-page__form-group options-page__form-group--checkbox">
        <label class="options-page__checkbox-label">
          <input class="options-page__checkbox" type="checkbox" bind:checked={syncEnabled} />
          Enable synchronization
        </label>
      </div>

      <div class="options-page__form-group">
        <label class="options-page__label" for="eventColor">Event Color</label>
        <select class="options-page__select" id="eventColor" bind:value={eventColorId}>
          {#each googleEventColors as color (color.id || color.name)}
            <option class="options-page__select-option" value={color.id} style="background-color: {color.hex}; color: {getContrastColor(color.hex)};">
              {color.name}
            </option>
          {/each}
        </select>
      </div>

      <div class="options-page__actions">
        <button class="options-page__button options-page__button--save-google" onclick={saveGoogleCalendarConfig}>Save Configuration</button>
        <button class="options-page__button options-page__button--primary-calendar" onclick={getPrimaryCalendar}>Use Primary Calendar</button>
      </div>

      {#if googleStatus}
        <div class="options-page__status options-page__status--success">{googleStatus}</div>
      {/if}

      {#if googleError}
        <div class="options-page__status options-page__status--error">{googleError}</div>
      {/if}
    </section>
  {/if}
</main>
