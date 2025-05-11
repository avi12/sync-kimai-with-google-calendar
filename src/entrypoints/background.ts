import { syncTimeEntries } from "@/services/syncService";
import { authState, kimaiCredentials } from "@/storage";

// Google OAuth configuration (moved from authService.ts)
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const CLIENT_SECRET = import.meta.env.VITE_GOOGLE_CLIENT_SECRET;
// Ensure browser object is available or handle its potential unavailability during top-level execution if necessary.
// For service workers, browser.identity.getRedirectURL() should be fine when called within an event handler or async function.
let REDIRECT_URI: string; // Will be initialized in defineBackground or when first needed

const SCOPES = ["https://www.googleapis.com/auth/calendar", "https://www.googleapis.com/auth/calendar.events"];

// Sign-in logic (adapted from authService.ts signInWithGoogle, PKCE removed)
async function performSignIn(): Promise<void> {
  if (!REDIRECT_URI) {
    REDIRECT_URI = browser.identity.getRedirectURL();
  }
  try {
    console.log("Background: Attempting to perform sign-in...");

    if (!CLIENT_ID || typeof CLIENT_ID !== "string" || CLIENT_ID.trim() === "") {
      console.error(
        "Background: Google CLIENT_ID is not configured or invalid. Please check your .env file and VITE_GOOGLE_CLIENT_ID variable."
      );
      await authState.setValue({
        isAuthenticated: false,
        token: undefined,
        refreshToken: undefined,
        expiresAt: undefined
      });
      await browser.runtime.sendMessage({
        type: "AUTH_STATE_CHANGED",
        isAuthenticated: false,
        error: "Client ID not configured"
      });
      return;
    }
    console.log("Background: CLIENT_ID:", CLIENT_ID); // Log to confirm it's loaded
    console.log("Background: Starting Google authentication process with REDIRECT_URI:", REDIRECT_URI);

    const authParams = {
      redirect_uri: REDIRECT_URI,
      client_id: CLIENT_ID,
      access_type: "offline", // Important for getting a refresh token
      response_type: "code",
      prompt: "consent", // Or "select_account"
      scope: SCOPES.join(" ")
    };
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams(authParams)}`;

    console.log("Background: Auth URL:", authUrl.toString());
    console.log("Background: Launching web auth flow...");
    const responseUrl = await browser.identity.launchWebAuthFlow({
      url: authUrl.toString(),
      interactive: true
    });

    console.log("Background: Response URL:", responseUrl);
    if (!responseUrl) {
      throw new Error("Authentication failed: No response URL");
    }

    const url = new URL(responseUrl);
    const code = url.searchParams.get("code");
    if (!code) {
      throw new Error("Authentication failed: No authorization code received");
    }

    console.log("Background: Authorization code received, exchanging for token...");
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        // Important: Specify content type for JSON body
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
        code
      })
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json();
      throw new Error(`Token exchange failed: ${errorData.error_description || errorData.error || "Unknown error"}`);
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;
    const expiresIn = tokenData.expires_in;

    if (!accessToken) {
      throw new Error("Authentication failed: No access token received from token endpoint");
    }

    const expiresAt = expiresIn ? Date.now() + parseInt(expiresIn, 10) * 1000 : undefined;
    await authState.setValue({
      isAuthenticated: true,
      token: accessToken,
      refreshToken,
      expiresAt
    });
    try {
      await browser.runtime.sendMessage({ type: "AUTH_STATE_CHANGED", isAuthenticated: true });
    } catch (e) {
      if (e instanceof Error && e.message.includes("Receiving end does not exist")) {
        console.log("Background: Popup not available to receive AUTH_STATE_CHANGED (success) message. State saved.");
      } else {
        console.warn("Background: Error sending AUTH_STATE_CHANGED (success) message:", e);
      }
    }
    console.log("Background: Google sign-in successful.");
  } catch (error) {
    console.error("Background: Google authentication error:", error);
    if (error instanceof Error) {
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      if (error.message.includes("Authorization page could not be loaded")) {
        console.error(
          "This error often occurs when the redirect URI doesn't match what's configured in the Google Cloud Console."
        );
        console.error("Current redirect URI:", REDIRECT_URI);
      }
    }
    await authState.setValue({
      isAuthenticated: false,
      token: undefined,
      refreshToken: undefined,
      expiresAt: undefined
    });
    try {
      // Optionally send AUTH_STATE_CHANGED false message here if not relying on popup to re-check on error
      await browser.runtime.sendMessage({
        type: "AUTH_STATE_CHANGED",
        isAuthenticated: false,
        error: error instanceof Error ? error.message : "Unknown auth error"
      });
    } catch (e) {
      if (e instanceof Error && e.message.includes("Receiving end does not exist")) {
        console.log("Background: Popup not available to receive AUTH_STATE_CHANGED (failure) message. State saved.");
      } else {
        console.warn("Background: Error sending AUTH_STATE_CHANGED (failure) message:", e);
      }
    }
    // Do not re-throw here to prevent unhandled rejection in listener, error is logged.
  }
}

// Sign-out logic (adapted from authService.ts signOut)
async function performSignOut(): Promise<void> {
  try {
    console.log("Background: Signing out...");
    await authState.setValue({
      isAuthenticated: false,
      token: undefined,
      refreshToken: undefined,
      expiresAt: undefined
    });
    try {
      await browser.runtime.sendMessage({ type: "AUTH_STATE_CHANGED", isAuthenticated: false });
    } catch (e) {
      if (e instanceof Error && e.message.includes("Receiving end does not exist")) {
        console.log("Background: Popup not available to receive AUTH_STATE_CHANGED (sign-out) message. State saved.");
      } else {
        console.warn("Background: Error sending AUTH_STATE_CHANGED (sign-out) message:", e);
      }
    }
    console.log("Background: Sign-out successful.");
  } catch (error) {
    console.error("Background: Sign out error:", error);
    // Optionally send AUTH_STATE_CHANGED false message here if not relying on popup to re-check on error
    // await browser.runtime.sendMessage({ type: "AUTH_STATE_CHANGED", isAuthenticated: false });
  }
}

// Token refresh logic
async function performTokenRefresh(): Promise<boolean> {
  console.log("Background: Attempting to refresh token...");
  const state = await authState.getValue();

  if (!state.refreshToken) {
    console.error("Background: No refresh token available for token refresh.");
    // Ensure auth state is cleared if refresh is impossible
    await authState.setValue({
      isAuthenticated: false,
      token: undefined,
      refreshToken: undefined,
      expiresAt: undefined
    });
    try {
      await browser.runtime.sendMessage({
        type: "AUTH_STATE_CHANGED",
        isAuthenticated: false,
        error: "No refresh token"
      });
    } catch (e) {
      if (e instanceof Error && e.message.includes("Receiving end does not exist")) {
        console.log(
          "Background: Popup not available to receive AUTH_STATE_CHANGED (no refresh token) message. State saved."
        );
      } else {
        console.warn("Background: Error sending AUTH_STATE_CHANGED (no refresh token) message:", e);
      }
    }
    return false;
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded" // Standard for token refresh
      },
      body: JSON.stringify({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: "refresh_token",
        refresh_token: state.refreshToken
      })
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json();
      console.error("Background: Token refresh failed.", errorData);
      // If refresh token is invalid (e.g., revoked), sign the user out
      if (errorData.error === "invalid_grant") {
        await performSignOut(); // This will clear state and notify
      } else {
        // For other errors, just notify that auth state might be stale, but don't clear refresh token yet
        try {
          await browser.runtime.sendMessage({
            type: "AUTH_STATE_CHANGED",
            isAuthenticated: false,
            error: "Refresh failed"
          });
        } catch (e) {
          if (e instanceof Error && e.message.includes("Receiving end does not exist")) {
            console.log("Background: Popup not available to receive AUTH_STATE_CHANGED (refresh failed) message.");
          } else {
            console.warn("Background: Error sending AUTH_STATE_CHANGED (refresh failed) message:", e);
          }
        }
      }
      return false;
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;
    const expiresIn = tokenData.expires_in;

    if (!accessToken) {
      console.error("Background: No access token received from refresh token endpoint.");
      try {
        await browser.runtime.sendMessage({
          type: "AUTH_STATE_CHANGED",
          isAuthenticated: false,
          error: "Refresh gave no token"
        });
      } catch (e) {
        if (e instanceof Error && e.message.includes("Receiving end does not exist")) {
          console.log("Background: Popup not available to receive AUTH_STATE_CHANGED (refresh no token) message.");
        } else {
          console.warn("Background: Error sending AUTH_STATE_CHANGED (refresh no token) message:", e);
        }
      }
      return false;
    }

    const expiresAt = expiresIn ? Date.now() + parseInt(expiresIn, 10) * 1000 : undefined;
    await authState.setValue({
      ...state, // Preserve other state properties like refreshToken
      isAuthenticated: true,
      token: accessToken,
      expiresAt
    });
    try {
      await browser.runtime.sendMessage({ type: "AUTH_STATE_CHANGED", isAuthenticated: true });
    } catch (e) {
      if (e instanceof Error && e.message.includes("Receiving end does not exist")) {
        console.log(
          "Background: Popup not available to receive AUTH_STATE_CHANGED (refresh success) message. State saved."
        );
      } else {
        console.warn("Background: Error sending AUTH_STATE_CHANGED (refresh success) message:", e);
      }
    }
    console.log("Background: Access token refreshed successfully.");
    return true;
  } catch (error) {
    console.error("Background: Error during token refresh:", error);
    // Notify that auth state might be stale
    try {
      await browser.runtime.sendMessage({
        type: "AUTH_STATE_CHANGED",
        isAuthenticated: false,
        error: "Refresh exception"
      });
    } catch (e) {
      if (e instanceof Error && e.message.includes("Receiving end does not exist")) {
        console.log("Background: Popup not available to receive AUTH_STATE_CHANGED (refresh exception) message.");
      } else {
        console.warn("Background: Error sending AUTH_STATE_CHANGED (refresh exception) message:", e);
      }
    }
    return false;
  }
}

export default defineBackground(() => {
  // Initialize REDIRECT_URI once the browser object is reliably available
  if (!REDIRECT_URI) {
    REDIRECT_URI = browser.identity.getRedirectURL();
  }

  browser.runtime.onMessage.addListener(async (message, sender) => {
    if (message.type === "INITIATE_SIGN_IN") {
      await performSignIn();
      return true;
    }

    if (message.type === "INITIATE_SIGN_OUT") {
      await performSignOut();
      return true;
    }

    if (message.type === "INITIATE_TOKEN_REFRESH") {
      await performTokenRefresh();
      return true;
    }

    if (message.type === "SAVE_KIMAI_CREDENTIALS") {
      console.log("Background: Received SAVE_KIMAI_CREDENTIALS", message.payload);
      const { instanceUrl, username, password } = message.payload;
      // TEMPORARY DEBUG LOG for password issue (now removed)
      // console.log(
      //   `[DEBUG] Background: Saving Kimai password - first char: "${password ? password[0] : ""}", last char: "${
      //     password ? password[password.length - 1] : ""
      //   }", length: ${password ? password.length : 0}`
      // );
      await kimaiCredentials.setValue({
        instanceUrl,
        username,
        password,
        isValidated: false,
        lastValidationError: undefined
      });
      // Notify UI components that Kimai credentials have changed
      browser.runtime
        .sendMessage({ type: "KIMAI_CREDENTIALS_CHANGED" })
        .catch(e => console.warn("Error sending KIMAI_CREDENTIALS_CHANGED message:", e));
      // Optionally, immediately trigger a connection test or let the user do it.
      // For now, just save. The options page can then trigger a test.
      return true;
    }

    if (message.type === "TEST_KIMAI_CONNECTION") {
      console.log("Background: Received TEST_KIMAI_CONNECTION");
      const creds = await kimaiCredentials.getValue();
      let statusResponse: { success: boolean; error?: string; message?: string } = { success: false };

      if (!creds.instanceUrl || !creds.username || !creds.password) {
        statusResponse = { success: false, error: "Kimai URL, username, or password not set." };
        await kimaiCredentials.setValue({ ...creds, isValidated: false, lastValidationError: statusResponse.error });
      } else {
        try {
          // Kimai typically uses X-AUTH-USER and X-AUTH-TOKEN headers for API key authentication
          const response = await fetch(`${creds.instanceUrl}/api/ping`, {
            method: "GET", // Explicitly GET for ping
            headers: {
              "X-AUTH-USER": creds.username,
              "X-AUTH-TOKEN": creds.password // The API token is treated as the password here
            }
          });

          if (response.ok) {
            const responseText = await response.text();
            // Kimai /api/ping should return "pong"
            if (responseText.includes("pong")) {
              statusResponse = { success: true, message: "Connection successful!" };
              await kimaiCredentials.setValue({ ...creds, isValidated: true, lastValidationError: undefined });
            } else {
              statusResponse = { success: false, error: "Unexpected response from /api/ping." };
              await kimaiCredentials.setValue({
                ...creds,
                isValidated: false,
                lastValidationError: statusResponse.error
              });
            }
          } else {
            statusResponse = { success: false, error: `Failed to connect: ${response.status} ${response.statusText}` };
            await kimaiCredentials.setValue({
              ...creds,
              isValidated: false,
              lastValidationError: statusResponse.error
            });
          }
        } catch (err) {
          console.error("Background: Error testing Kimai connection:", err);
          statusResponse = { success: false, error: err instanceof Error ? err.message : "Unknown network error" };
          await kimaiCredentials.setValue({ ...creds, isValidated: false, lastValidationError: statusResponse.error });
        }
      }
      // Send status back to the calling tab (options page)
      if (sender.tab?.id) {
        browser.tabs
          .sendMessage(sender.tab.id, { type: "KIMAI_CONNECTION_STATUS", payload: statusResponse })
          .catch(e => console.warn("Error sending KIMAI_CONNECTION_STATUS to tab:", e));
      }
      // Also broadcast a general change message
      browser.runtime
        .sendMessage({ type: "KIMAI_CREDENTIALS_CHANGED" })
        .catch(e => console.warn("Error sending KIMAI_CREDENTIALS_CHANGED message post-test:", e));
      return true; // Indicate that we will respond asynchronously (though direct tab message is used here)
    }

    if (message.type === "AUTH_STATE_CHANGED") {
      console.log("Background: Auth state changed message received:", message.isAuthenticated);
      if (message.isAuthenticated) {
        try {
          // Initial sync after authentication
          console.log("Background: Attempting initial sync after auth.");
          await syncTimeEntries();
        } catch (error) {
          console.error("Background: Initial sync failed:", error);
        }
      }
      // No return true needed here as it's not expecting a response
      return;
    }
  });

  browser.alarms.create("syncAlarm", {
    periodInMinutes: 60
  });

  browser.alarms.onAlarm.addListener(async alarm => {
    if (alarm.name === "syncAlarm") {
      const state = await authState.getValue();
      if (state.isAuthenticated) {
        console.log("Background: Running scheduled sync via alarm.");
        try {
          await syncTimeEntries();
        } catch (error) {
          console.error("Background: Scheduled sync failed:", error);
        }
      } else {
        console.log("Background: Scheduled sync skipped, user not authenticated.");
      }
    }
  });

  console.log("Background script defined and listeners attached.");
});
