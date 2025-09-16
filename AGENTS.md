# Kimai Google Calendar Sync Agent

This agent develops and maintains a Chrome extension that synchronizes Kimai timesheets with Google Calendar.

## Current Focus

The extension exists. The focus is on closing feature gaps, improving robustness, and handling failures gracefully.

## Updated Requirements

- **Popup UI:** Must provide sync trigger, status display, project selection, credential entry, and Google reauthentication.
- **Messaging:** Robust messaging for status, errors, and sync triggers between popup, background, and content scripts.
- **Error Handling:**
  - Detect and handle Google refresh token expiry (prompt reauth and retry).
  - Detect incorrect/missing Kimai credentials (prompt and retry).
  - Handle sync conflicts and retries.
- **Event Mapping:** Allow customization of how Kimai timesheet properties map to Google Calendar events.
- **Credential Feedback:** Immediate feedback on credential validity and sync status.
- **Sync Logic:**
  - Detect form submission and tracking stop via DOM events.
  - Track last synced timesheet ID for incremental sync (do not follow "My Times" page).
  - Only show “synced” status when events are confirmed in Google Calendar.
- **Code Quality:** All code must be DRY and fully typed.
- **User Feedback:** Only display “synced” status when events are actually synced.

## Failure Handling

- **Google Refresh Token Expiry:** Prompt user to reauthenticate and retry sync.
- **Kimai Credentials Incorrect/Missing:** Prompt user to update credentials and retry.

## Technical Stack

- **Framework:** WXT (Web Extension Framework)
- **UI Language:** Svelte
- **Programming Language:** TypeScript
- **Authentication:** Google API (OAuth2), Kimai API (user credentials)
- **Storage:** Browser local storage via WXT's storage API
