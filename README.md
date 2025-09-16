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
- In-popup settings configuration for Kimai credentials and Google Calendar preferences.
- Connection testing for Kimai instance.
- Color-coded event types for better organization.
- Toggleable settings panel for easy access.

## Technologies Used

- **WXT Framework**: For building the browser extension.
- **TypeScript**: For the entire codebase.
- **Svelte 5**: For the extension's popup user interface.
- **Kimai REST API**: To fetch time entry data from the user's Kimai instance.
- **Google Calendar API**: To create, update, and manage calendar events.

## Prerequisites

Before you begin, ensure you have the following:

- [Node.js](https://nodejs.org/) (LTS version recommended)
- [pnpm](https://pnpm.io/installation) package manager
- An active Kimai instance (self-hosted or cloud)
- A Google Account

## Setup Instructions

### 1. Clone the Repository

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Obtain API Credentials

#### a. Kimai API Credentials

To allow the extension to access your Kimai data, you need to generate an API token:

1. Log in to your Kimai instance.
2. Navigate to your **User Profile** or **API Settings** section (this might vary slightly depending on your Kimai
   version).
3. Look for an option to create or manage **API tokens** or **API passwords**.
4. Generate a new API token or set a password.
5. **Copy the Kimai instance URL (e.g., `https://your-kimai-instance.com`) and the generated API Token.** You will need
   these later.

_Note: The exact steps might differ based on your Kimai version and configuration. Consult your Kimai documentation if
needed._

#### b. Google Calendar API Credentials (OAuth 2.0 Client ID)

To allow the extension to access your Google Calendar, you need to create OAuth 2.0 credentials:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. **Create a new project** or select an existing one.
3. Enable the [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com)
4. **Configure the OAuth consent screen:**

- Go to **APIs & Services > OAuth consent screen**.
- Choose **External** user type (unless you are a Google Workspace user and this is an internal app).
- Fill in the required information (App name, User support email, Developer contact information).
- **Scopes:** Add the `https://www.googleapis.com/auth/calendar.events` scope. This allows the extension to create,
  read, update, and delete events on your calendars.
- Add test users if your app is in testing mode.

5. **Create OAuth 2.0 Client ID:**

   - Go to **APIs & Services > Credentials**.
   - Click **+ CREATE CREDENTIALS** and select **OAuth client ID**.
   - For **Application type**, select **Web application**.
   - Give your OAuth client ID a name (e.g., "Kimai Sync Extension Client").
   - **Authorized redirect URIs:** Add `https://<extension-id>.chromiumapp.org/` (or the equivalent for other browsers)
     to the list.
   - During development with WXT (`pnpm dev`), the extension ID is usually generated and can be found on the
     `chrome://extensions` page after loading the unpacked extension.
   - For a published extension, you'll get a stable ID from the respective browser's web store.
   - It will look something like: `abcdefghijklmnopqrstuvwxyzabcdef`
   - Click **CREATE**.

6. Create in the root directory `.env`.
7. **Copy your Client ID and Client Secret** and paste them as `VITE_GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_SECRET`
   respectively.

\_Important: The redirect URI for browser extensions using `browser.identity.getRedirectURL()` is typically formatted
as `https://<extension-id>.chromiumapp.org/` or `https://<extension-id>.extensions.allizom.org/` (for Firefox).

### 4. Configure the Extension

Once the extension is built and loaded into your browser:

1. Click the extension icon in your browser toolbar to open the popup.
2. Click the "Settings" button to open the settings panel.
3. Configure your Kimai credentials:

- Enter your Kimai Instance URL
- Enter your Kimai Username
- Enter your Kimai Password
- Click "Save Credentials"
- Click "Test Connection" to verify your credentials work

4. Configure your Google Calendar settings:

- Enter your Calendar ID (or click "Use Primary Calendar" to auto-fill)
- Enable synchronization if desired
- Select an event color from the dropdown
- Click "Save Configuration"

5. You will then be prompted to authenticate with your Google Account via the extension's popup.

Note: All settings are now available directly in the popup interface. The options page will redirect you to the popup for configuration.

### 5. Build and Load the Extension

#### Development Mode (with Hot Reloading)

```bash
pnpm dev
```

This command will build the extension and watch for changes. To load the extension in your browser (e.g., Chrome):

1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** (toggle switch usually in the top right).
3. Drag-drop the `.output/chrome-mv3` to the browser window.

#### Production Build

```bash
pnpm build
```

This command will create a production-ready build of the extension in the `.output` directory. You can then package the
appropriate subfolder (e.g., `.output/chrome-mv3.zip`) for submission to browser web stores.

## How It Works

The extension's background script periodically fetches time entries from your Kimai instance using the Kimai API. It
then uses the Google Calendar API to:

- Create new calendar events for Kimai entries not yet synced.
- Update existing calendar events if the corresponding Kimai entries have changed.

Synchronization status and manual controls are available through the extension's popup.
