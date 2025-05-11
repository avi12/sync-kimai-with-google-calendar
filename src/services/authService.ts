import { authState } from "@/storage";

// CLIENT_ID and CLIENT_SECRET are now managed by the background script.
// REDIRECT_URI and SCOPES are also managed by the background script.

/**
 * Initiates a token refresh process via the background script.
 * Returns true if the message to refresh was sent, false otherwise.
 * The actual refresh result will be reflected in authState changes.
 */
async function triggerRefreshTokenInBackground(): Promise<boolean> {
  try {
    // Components should listen to authState changes to know if refresh was successful
    await browser.runtime.sendMessage({ type: "INITIATE_TOKEN_REFRESH" });
    return true;
  } catch (error) {
    console.error("authService: Error sending INITIATE_TOKEN_REFRESH message:", error);
    return false;
  }
}

/**
 * Initiates a sign-out process via the background script.
 */
async function triggerSignOutInBackground(): Promise<void> {
  try {
    await browser.runtime.sendMessage({ type: "INITIATE_SIGN_OUT" });
  } catch (error) {
    // Error is handled by the popup if message sending fails, background handles its own errors.
    console.error("authService: Error sending INITIATE_SIGN_OUT message:", error);
    // Re-throw so UI can potentially display an error if messaging itself fails.
    throw error;
  }
}

/**
 * Check if the current token is valid and not expired.
 * If the token is expired but a refresh token is available, it attempts to trigger a refresh via the background script.
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    const state = await authState.getValue();

    if (!state.isAuthenticated || !state.token) {
      return false;
    }

    // Check if token is expired
    if (state.expiresAt && Date.now() > state.expiresAt) {
      console.log("authService: Access token expired, attempting to trigger refresh.");

      if (state.refreshToken) {
        const messageSent = await triggerRefreshTokenInBackground();
        if (messageSent) {
          // We can't know the result of the refresh immediately here.
          // The caller (UI) should observe authState for changes.
          // For an immediate check, this path means "currently expired, refresh attempted".
          // Depending on UX, might return false and let UI show "refreshing..."
          // or true optimistically if refresh is usually fast.
          // Let's return false, indicating current state is "not authed with valid token".
          return false;
        }
      }

      // If refresh couldn't be triggered or no refresh token, trigger sign out.
      console.log("authService: Token refresh failed to trigger or no refresh token, signing out.");
      await triggerSignOutInBackground();
      return false;
    }

    return true; // Token exists and is not expired
  } catch (error) {
    console.error("authService: Error checking authentication:", error);
    return false;
  }
}

/**
 * A simple getter for the current access token, if available and valid.
 * This might be used by API service modules.
 * It will attempt to refresh the token if it's expired.
 */
export async function getAccessToken(): Promise<string | undefined> {
  const authed = await isAuthenticated(); // This will trigger refresh if needed
  if (authed) {
    const state = await authState.getValue();
    return state.token;
  }
  // If not authenticated, or if isAuthenticated returned false because token is expired and refresh is pending,
  // we might need to wait for a moment for the refresh to complete.
  // This simple getAccessToken doesn't handle that waiting logic.
  // A more robust solution might involve event listeners or promises for refresh completion.
  // For now, if isAuthenticated is false, we assume no valid token immediately available.
  const stateAfterCheck = await authState.getValue();
  return stateAfterCheck.isAuthenticated ? stateAfterCheck.token : undefined;
}
