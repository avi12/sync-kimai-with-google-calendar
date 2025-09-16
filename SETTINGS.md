# Kimai Google Calendar Sync - Settings Documentation

## Overview

This document explains how to configure and use the settings functionality in the Kimai Google Calendar Sync browser extension. The settings panel allows users to configure their Kimai credentials and Google Calendar preferences directly from the popup interface.

## Settings Panel

### Accessing Settings

Click the "Settings" button in the main popup interface to toggle the settings panel visibility.

### Kimai Configuration

#### Fields

- **Instance URL**: The URL of your Kimai instance (e.g., https://your-kimai-instance.com)
- **Username**: Your Kimai username
- **Password**: Your Kimai password (stored securely, not displayed after saving)

#### Actions

- **Save Credentials**: Saves the entered credentials to browser storage
- **Test Connection**: Verifies that the credentials work with your Kimai instance

#### Status Messages

- Success messages appear in green
- Error messages appear in red
- Previous validation errors are shown when loading settings

### Google Calendar Configuration

#### Fields

- **Calendar ID**: The ID of the Google Calendar to sync with (usually your email address for the primary calendar)
- **Enable synchronization**: Checkbox to enable/disable synchronization
- **Event Color**: Dropdown to select the color for synced events

#### Actions

- **Save Configuration**: Saves the Google Calendar settings
- **Use Primary Calendar**: Automatically sets the calendar ID to your primary Google Calendar

#### Status Messages

- Success messages appear in green
- Error messages appear in red

## Technical Implementation

### State Management

The settings panel uses Svelte's reactive state management with `$state` for all form fields and status indicators.

### Message Passing

All settings operations communicate with the background script using `browser.runtime.sendMessage()` with specific message types:

- `SAVE_KIMAI_CREDENTIALS`
- `TEST_KIMAI_CONNECTION`
- `SAVE_GOOGLE_CALENDAR_CONFIG`
- `GET_PRIMARY_CALENDAR`

### Security

- Passwords are cleared from the input field after saving for security
- Credentials are stored securely in browser storage
- Connection testing is performed without exposing credentials to the popup

### Error Handling

- All async operations include proper error handling
- Error messages are displayed to the user
- Status messages automatically clear after 3 seconds for success messages

## CSS Styling

### New Classes

- `.popup__section--settings`: Container for the settings section
- `.popup__settings-group`: Groups related settings fields
- `.popup__settings-group-title`: Title for settings groups
- `.popup__form-group`: Container for form fields
- `.popup__label`: Form field labels
- `.popup__input`: Text input fields
- `.popup__select`: Dropdown select fields
- `.popup__checkbox-label`: Container for checkbox labels
- `.popup__checkbox`: Checkbox input elements
- `.popup__actions`: Container for action buttons
- `.popup__status--success`: Success status messages
- `.popup__status--error`: Error status messages

### Responsive Design

The settings panel is designed to work within the fixed-width popup (320px) while maintaining readability and usability.

## Usage Workflow

1. Click "Settings" to open the settings panel
2. Enter Kimai credentials and click "Save Credentials"
3. Click "Test Connection" to verify credentials work
4. Configure Google Calendar settings
5. Click "Save Configuration" to save Google Calendar preferences
6. Click "Use Primary Calendar" to automatically set your primary calendar
7. Close settings panel when finished

## Troubleshooting

### Connection Issues

- Verify Kimai instance URL is correct
- Check username and password
- Ensure Kimai API is accessible
- Check browser console for detailed error messages

### Calendar Issues

- Verify Google Calendar ID is correct
- Ensure you're signed into the correct Google account
- Check that the calendar exists and is accessible
- Verify synchronization is enabled

### General Issues

- Refresh the popup to reload settings
- Check browser console for JavaScript errors
- Clear browser storage if settings become corrupted
