# Kimai to Google Calendar Sync Extension

This browser extension synchronizes time entries from your Kimai time tracking system to your Google Calendar. When you
add or modify a time entry with start and end times in Kimai, the extension automatically creates or updates the
corresponding event in your Google Calendar.

## Target Audience

This extension is for users who utilize Kimai for time tracking and wish to have their time entries automatically
reflected in their Google Calendar for better visibility and scheduling.

## Features

- Automatically syncs time entries from Kimai to Google Calendar.
- Creates new Google Calendar events for new Kimai entries.
- Updates existing Google Calendar events when corresponding Kimai entries are modified.
- User-friendly interface for Google Account authentication and status display.
- In-popup settings configuration for Kimai instance URL and Google Calendar preferences.
- Connection testing for Kimai instance.
- Color-coded event types for better organization.
- Toggleable settings panel for easy access.

## Technologies Used

- **WXT Framework**: For building the browser extension.
- **TypeScript**: For the entire codebase.
- **Svelte 5**: For the extension's popup user interface.
- **Kimai REST API**: To fetch time entry data from the user's Kimai instance.
- **Google Calendar API**: To create, update, and manage calendar events.

## Setup Instructions

### 1. Prerequisites and Initial Setup

Before you begin, ensure you have the following:

- [Node.js](https://nodejs.org) (LTS version recommended)
- [Bun](https://bun.com)
- An active Kimai instance (self-hosted or cloud)

Then, clone the repository and install dependencies:

```bash
git clone https://github.com/avi12/sync-kimai-with-google-calendar.git
cd sync-kimai-with-google-calendar
bun install
```

### 2. Obtain API Credentials

Before creating your Google Cloud Platform project, you need to establish a consistent extension ID by following the
appropriate guide(s):

**For Chrome:**

1. Follow the instructions
   at [Chrome Extension OAuth2 Integration Guide](https://developer.chrome.com/docs/extensions/how-to/integrate/oauth) to
   set up your extension ID. This ensures your extension has a consistent ID across sessions, which is required for
   OAuth redirect URIs.

2. Build the extension
   1. Run `bun run build`
   2. Open `chrome://extensions`, toggle on **Developer mode**
   3. Load the unpacked built extension into Chrome, e.g. drag-drop the directory
   4. Copy the persistent extension ID

3. Go to the [Google Cloud Console](https://console.cloud.google.com)

4. Create a new project or select an existing one

5. Enable the [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com)

6. **Create OAuth 2.0 Client ID:**

   1. Go to [Clients](https://console.developers.google.com/auth/clients)
   2. Click **Create client**
   3. For **Application type**, select **Web application**
   4. Give your OAuth client a name (e.g., "Kimai Sync Extension Client")
   5. **Authorized redirect URI:** Add `https://<extension-id>.chromiumapp.org/` to the list, where `<extension-id>` is
     the ID copied earlier
   6. Click **Create**

7. Create in the root directory `.env`

8. **Copy your Client ID and Client Secret** and paste them as `VITE_GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_SECRET`
   respectively.

**For Firefox:**

1. In `wxt.config.ts` modify the `gecko.id` as needed
2. Build the extension
   1. Run `bun run build:firefox`
   2. Follow [this guide](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/)
   3. In `addons:debugging`, click **Inspect** next to the extension
   4. Run `chrome.identity.getRedirectURL()`
   5. Copy the redirect URI

3. Go to the [Google Cloud Console](https://console.cloud.google.com)
4. Create a new project or select an existing one
5. Enable the [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com)

6. Create in the root directory `.env`

7. **Copy your Client ID and Client Secret** and paste them as `VITE_GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_SECRET`
   respectively.

### 3. Configure the Extension

Once the extension is built and loaded into your browser:

1. Click the extension icon in your browser toolbar to open the popup page
2. Login with Google
3. Configure your Kimai connection:
   1. Enter your Kimai Instance URL
   2. Click "Save Credentials"

### 4. Pack the extension
```bash
bun run build:pack
```
or
```bash
bun run build:pack:firefox
```
or
```bash
bun run build:pack:all
```

### 5. Distribution

Chrome:
1. Send the zip to anyone who wants to install it

Firefox:
1. Upload the zip to [AMO](https://addons.mozilla.org/en-US/developers/)
2. If you want to distribute it publicly:
   - Send the URL to the listing to anyone who wants to install it
3. If you want to distribute it privately:
   1. Wait until it gets approved
   2. Download and share the XPI file with anyone who wants to install it


# License
See the [license](https://github.com/avi12/sync-kimai-with-google-calendar/blob/main/LICENSE)
