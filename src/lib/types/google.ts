export type GoogleUser = {
  /**
   * A unique identifier for the user.
   */
  sub: string;
  /**
   * The user's full name.
   */
  name: string;
  /**
   * The user's first name.
   */
  given_name: string;
  /**
   * The user's last name.
   */
  family_name: string;
  /**
   * The URL of the user's profile picture.
   */
  picture: string;
  /**
   * The user's email address.
   */
  email: string;
  /**
   * A boolean indicating if the email address is verified.
   */
  email_verified: boolean;
};

type GoogleAuthAccessTokenResponseBase = {
  /**
   * The actual access token string issued by the authorization server.
   * This token is used to authenticate requests to Google APIs.
   */
  access_token: string;
  /**
   * The lifetime in seconds of the access token.
   * For example, a value of "3600" indicates that the access token will expire in one hour from the time the response was generated.
   */
  expires_in: number;
  /**
   * The scope of access granted by the user.
   * This parameter is required if the granted scope differs from the requested scope.
   */
  scope: string;
  /**
   * The type of token, which is typically "Bearer" for OAuth 2.0.
   */
  token_type: string;
};

export type GoogleAuthAccessTokenResponse = GoogleAuthAccessTokenResponseBase & {
  /**
   * A token that can be used to obtain a new access token when the current one expires.
   * This is typically provided when the initial authorization request includes the `access_type=offline` parameter.
   */
  refresh_token: string;
  /**
   * The ID token.
   */
  id_token: string;
  /**
   * The type of token, which is typically "Bearer" for OAuth 2.0.
   */
  token_type: "Bearer";
};

export type CalendarListRequest = {
  /**
   * Filters the results to include only calendars where the user has a specific minimum access role.
   * Acceptable values are:
   * - `freeBusyReader`: The user can read free/busy information.
   * - `owner`: The user can read and modify events and access control lists.
   * - `reader`: The user can read events that are not private.
   * - `writer`: The user can read and modify events.
   */
  minAccessRole?: "freeBusyReader" | "owner" | "reader" | "writer";
  /**
   * Specifies the maximum number of entries to return on a single result page.
   * By default, this is 100 entries, and the maximum allowed is 250.
   */
  maxResults?: number;
  /**
   * A token used to retrieve a specific page of results.
   * This is used for pagination when the results span multiple pages.
   */
  pageToken?: string;
  /**
   * A boolean flag that, if set to `true`, includes deleted calendar list entries in the result.
   * The default value is `false`.
   */
  showDeleted?: boolean;
  /**
   * A boolean flag that, if set to `true`, includes hidden entries in the result.
   * The default value is `false`.
   */
  showHidden?: boolean;
  /**
   * A token used for incremental synchronization.
   * It is obtained from the `nextSyncToken` field of a previous `list` request and allows you to retrieve only entries that have changed since that previous request.
   */
  syncToken?: string;
};

export type EventsListRequest = {
  /**
   * Whether to always include the `email` property in the `creator` and `organizer` fields of the event.
   * This is useful when the email address is not available through other means.
   */
  alwaysIncludeEmail?: boolean;
  /**
   * Specifies an event ID in iCalendar format to search for a particular event.
   */
  iCalUID?: string;
  /**
   * The maximum number of attendees to include in the response.
   */
  maxAttendees?: number;
  /**
   * Sets the maximum number of events to return per page.
   * The default is 250, and the maximum allowed is 2500.
   */
  maxResults?: number;
  /**
   * Specifies the order of the events in the response.
   * Common values include "startTime" (for single events) and "updated".
   */
  orderBy?: "startTime" | "updated";
  /**
   * Used for pagination, this token specifies which result page to return.
   */
  pageToken?: string;
  /**
   * Filters events based on private extended properties, specified as `propertyName=value`.
   * This parameter can be repeated.
   */
  privateExtendedProperty?: string;
  /**
   * A free-text search term that matches events based on their summary, description, location, and attendee/organizer details.
   */
  q?: string;
  /**
   * Filters events based on shared extended properties, specified as `propertyName=value`.
   * This parameter can be repeated.
   */
  sharedExtendedProperty?: string;
  /**
   * A boolean value indicating whether to include deleted events in the response.
   * If `nextSyncToken` is used, this parameter must be set to `true`.
   */
  showDeleted?: boolean;
  /**
   * A boolean value indicating whether to include events for which the user has been invited but the event is hidden from the calendar.
   */
  showHiddenInvitations?: boolean;
  /**
   * A boolean value that, when set to `true`, expands recurring events into individual instances.
   */
  singleEvents?: boolean;
  /**
   * Used for incremental synchronization, this token is obtained from the `nextSyncToken` field of a previous `list` request.
   * Note that it cannot be used in conjunction with `iCalUID`, `orderBy`, `privateExtendedProperty`, `q`, `sharedExtendedProperty`, `timeMin`, `timeMax`, or `updatedMin`.
   */
  syncToken?: string;
  /**
   * An RFC3339 timestamp that defines the upper bound (exclusive) for an event's end time to filter results.
   */
  timeMax?: string;
  /**
   * An RFC3339 timestamp that defines the lower bound (exclusive) for an event's start time to filter results.
   */
  timeMin?: string;
  /**
   * Specifies the time zone used in the response.
   */
  timeZone?: string;
  /**
   * An RFC3339 timestamp that defines the lower bound for an event's last modification time to filter results.
   */
  updatedMin?: string;
};

export type EventsDeleteRequest = {
  /**
   * This parameter controls who receive notifications about the event's deletion.
   * Accepted values are:
   * - "all": Notifications are sent to all guests.
   * - "externalOnly": Notifications are sent only to non-Google Calendar guests.
   * - "none": No notifications are sent.
   */
  sendUpdates?: "all" | "externalOnly" | "none";
};

export type EventsInsertRequest = {
  /**
   * An integer (0 or 1) indicating the version of conference data supported by the API client.
   * The default is 0.
   */
  conferenceDataVersion?: number;
  /**
   * An integer specifying the maximum number of attendees to include in the response.
   */
  maxAttendees?: number;
  /**
   * A string that determines whether notifications about the event's creation are sent.
   * Acceptable values are "all", "externalOnly", or "none".
   * The default is "none".
   */
  sendUpdates?: "all" | "externalOnly" | "none";
  /**
   * A boolean value indicating whether the API client supports event attachments.
   * The default is `False`.
   */
  supportsAttachments?: boolean;
};

export type EventInsertBody = {
  /**
   * Title of the event.
   */
  summary?: string;
  /**
   * Description of the event.
   */
  description?: string;
  /**
   * The start time of the event.
   */
  start: {
    /**
     * The date and time when the event starts.
     */
    dateTime: string;
    /**
     * The time zone of the start time.
     */
    timeZone?: string | undefined;
  };
  /**
   * The end time of the event.
   */
  end: {
    /**
     * The date and time when the event ends.
     */
    dateTime: string;
    /**
     * The time zone of the end time.
     */
    timeZone?: string | undefined;
  };
  /**
   * The color of the event.
   */
  colorId?: string;
  /**
   * Extended properties of the event.
   */
  extendedProperties?: {
    /**
     * Private extended properties.
     */
    private?: Record<string, string>;
    /**
     * Shared extended properties.
     */
    shared?: Record<string, string>;
  };
};

export type EventUpdateBody = Partial<EventInsertBody>;

export type EventAttendee = {
  /**
   * The attendee's email address.
   * This field is required when adding an attendee and must be a valid RFC5322 email address.
   */
  email: string;
  /**
   * The attendee's name, if available.
   */
  displayName?: string;
  /**
   * The attendee's response status. Possible values include:
   * - "needsAction": The attendee has not responded.
   * - "declined": The attendee has declined.
   * - "tentative": The attendee has tentatively accepted.
   * - "accepted": The attendee has accepted.
   */
  responseStatus: "needsAction" | "declined" | "tentative" | "accepted";
};

export type GoogleCalendarEvent = {
  /**
   * Type of the resource. Value is `calendar#event`.
   */
  kind: "calendar#event";
  /**
   * ETag of the resource.
   */
  etag: string;
  /**
   * Opaque identifier of the event.
   */
  id: string;
  /**
   * Status of the event.
   */
  status: "confirmed" | "tentative" | "cancelled";
  /**
   * An absolute link to the Google Calendar Web UI.
   */
  htmlLink: string;
  /**
   * Creation time of the event (as a RFC3339 timestamp).
   */
  created: string;
  /**
   * Last modification time of the event (as a RFC3339 timestamp).
   */
  updated: string;
  /**
   * Title of the event.
   */
  summary: string;
  /**
   * Description of the event.
   */
  description?: string;
  /**
   * Geographic location of the event as free-form text.
   */
  location?: string;
  /**
   * Color of the event.
   */
  colorId?: string;
  /**
   * The creator of the event.
   */
  creator: {
    /**
     * The creator's email address.
     */
    email: string;
    /**
     * The creator's display name.
     */
    displayName?: string;
    /**
     * Whether the creator is the authenticated user.
     */
    self: boolean;
  };
  /**
   * The organizer of the event.
   */
  organizer: {
    /**
     * The organizer's email address.
     */
    email: string;
    /**
     * The organizer's display name.
     */
    displayName?: string;
    /**
     * Whether the organizer is the authenticated user.
     */
    self: boolean;
  };
  /**
   * The start time of the event.
   */
  start: {
    /**
     * The date, if this is an all-day event.
     */
    date?: string;
    /**
     * The date and time, if this is a timed event.
     */
    dateTime?: string;
    /**
     * The time zone of the start time.
     */
    timeZone?: string;
  };
  /**
   * The end time of the event.
   */
  end: {
    /**
     * The date, if this is an all-day event.
     */
    date?: string;
    /**
     * The date and time, if this is a timed event.
     */
    dateTime?: string;
    /**
     * The time zone of the end time.
     */
    timeZone?: string;
  };
  /**
   * Recurrence rules for recurring events.
   */
  recurrence?: Array<"RDATE" | "EXRULE" | "EXDATE">;
  /**
   * Whether the event is opaque or transparent.
   */
  transparency?: "opaque" | "transparent";
  /**
   * Visibility of the event.
   */
  visibility?: "default" | "public" | "private" | "confidential";
  /**
   * The iCalUID of the event.
   */
  iCalUID: string;
  /**
   * Sequence number of the event.
   */
  sequence: number;
  /**
   * Reminders for the event.
   */
  reminders: {
    /**
     * Whether to use default reminders.
     */
    useDefault: boolean;
    /**
     * Overrides for default reminders.
     */
    overrides?: Array<{
      /**
       * The method of notification.
       */
      method: "email" | "popup";
      /**
       * The number of minutes before the event when the reminder should trigger.
       */
      minutes: number;
    }>;
  };
  /**
   * The type of the event.
   */
  eventType: "birthday" | "default" | "focusTime" | "fromGmail" | "outOfOffice" | "workingLocation";
  /**
   * Birthday properties for birthday events.
   */
  birthdayProperties?: {
    /**
     * Contact for the birthday.
     */
    contact?: string;
    /**
     * Type of birthday.
     */
    type: "anniversary" | "birthday" | "custom" | "other" | "self";
  };
  /**
   * The attendees of the event.
   */
  attendees?: EventAttendee[];
  /**
   * Attachments to the event.
   */
  attachments?: Array<{
    /**
     * The URL of the file.
     */
    fileUrl: string;
    /**
     * The title of the attachment.
     */
    title: string;
    /**
     * The URL of the icon for the attachment.
     */
    iconLink: string;
  }>;
};

export type GoogleCalendar = {
  /**
   * Unique identifier for the calendar.
   */
  id: string;
  /**
   * Title of the calendar.
   */
  summary: string;
};

export type CalendarEvent = {
  /**
   * Opaque identifier of the event.
   */
  id: string;
  /**
   * Title of the event.
   */
  summary: string;
  /**
   * An absolute link to the Google Calendar Web UI.
   */
  htmlLink: string;
  /**
   * Last modification time of the event (as a RFC3339 timestamp).
   */
  updated?: string;
  /**
   * The start time of the event.
   */
  start?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  /**
   * The end time of the event.
   */
  end?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  /**
   * Description of the event.
   */
  description?: string;
  /**
   * Extended properties of the event.
   */
  extendedProperties?: {
    /**
     * Private extended properties.
     */
    private?: Record<string, string>;
    /**
     * Shared extended properties.
     */
    shared?: Record<string, string>;
  };
};

export type CalendarListResponse = {
  /**
   * Identifies the resource type, which will be `calendar#calendarList`.
   */
  kind: "calendar#calendarList";
  /**
   * An ETag for the collection, used for caching.
   */
  etag: string;
  /**
   * If no `nextPageToken` is present, this token can be used in a future request to get only changes since this response.
   */
  nextSyncToken: string;
  /**
   * A list of `calendarListEntry` resources, each representing a calendar on the user's list.
   */
  items: CalendarListEntry[];
};

export type CalendarListEntry = {
  /**
   * Type of the resource. Value is `calendar#calendarListEntry`.
   */
  kind: "calendar#calendarListEntry";
  /**
   * ETag of the resource.
   */
  etag: string;
  /**
   * The identifier of the calendar.
   */
  id: string;
  /**
   * The title of the calendar.
   */
  summary: string;
  /**
   * A description of the calendar.
   */
  description?: string;
  /**
   * The time zone of the calendar.
   */
  timeZone: string;
  /**
   * The summary that the authenticated user has for this calendar.
   */
  summaryOverride?: string;
  /**
   * The color ID of the calendar.
   */
  colorId: string;
  /**
   * The background color of the calendar in hexadecimal format.
   */
  backgroundColor: string;
  /**
   * The foreground color of the calendar in hexadecimal format.
   */
  foregroundColor: string;
  /**
   * Whether the calendar content shows up in the calendar UI.
   */
  selected: boolean;
  /**
   * The effective access role the authenticated user has on the calendar.
   */
  accessRole: "freeBusyReader" | "owner" | "reader" | "writer";
  /**
   * The default reminders that the authenticated user has for this calendar.
   */
  defaultReminders: DefaultReminder[];
  /**
   * Details about conferencing for the calendar.
   */
  conferenceProperties?: ConferenceProperties;
  /**
   * The notifications that the authenticated user is receiving for this calendar.
   */
  notificationSettings?: NotificationSettings;
  /**
   * Whether the calendar is the primary calendar of the authenticated user.
   */
  primary?: boolean;
};

export type DefaultReminder = {
  /**
   * Specifies the delivery method for the reminder, such as "email" or "popup".
   */
  method: string;
  /**
   * An integer indicating how many minutes before the event's start time the reminder should be triggered.
   */
  minutes: number;
};

export type ConferenceProperties = {
  /**
   * A list of strings that specifies the types of conference solutions supported for a given calendar.
   * Possible values are: "eventHangout", "eventNamedHangout", "hangoutsMeet".
   */
  allowedConferenceSolutionTypes: string[];
};

export type NotificationSettings = {
  /**
   * The list of notifications that the authenticated user is receiving for this calendar.
   */
  notifications: Notification[];
};

export type Notification = {
  /**
   * The type of notification.
   */
  type: string;
  /**
   * The method of notification (e.g., "email", "sms", "popup").
   */
  method: string;
};

export type EventsListResponse = {
  /**
   * Type of the collection. Value is `calendar#events`.
   */
  kind: "calendar#events";
  /**
   * ETag of the collection.
   */
  etag: string;
  /**
   * Title of the calendar.
   */
  summary: string;
  /**
   * Last modification time of the calendar (as an RFC3339 timestamp).
   */
  updated: string;
  /**
   * The time zone of the calendar.
   */
  timeZone: string;
  /**
   * The user's access role for this calendar.
   */
  accessRole: string;
  /**
   * The default reminders for the calendar.
   */
  defaultReminders: DefaultReminder[];
  /**
   * Token to retrieve the next page of results.
   */
  nextPageToken?: string;
  /**
   * Token for incremental synchronization.
   */
  nextSyncToken?: string;
  /**
   * An array of event resources, each containing details about an event.
   */
  items: GoogleCalendarEvent[];
};

export type GoogleAuth = {
  /**
   * The access token.
   */
  accessToken?: string;
  /**
   * The refresh token.
   */
  refreshToken?: string;
  /**
   * The timestamp when the access token expires.
   */
  expiresAt?: number;
  /**
   * An error message, if authentication failed.
   */
  error?: string;
};

export type GoogleAuthCodeRequest = {
  /**
   * Your application's client ID, which you obtain from the Google Cloud Console.
   */
  client_id: string;
  /**
   * The URL to which Google redirects the user's browser after they complete the authorization process.
   * This URI must precisely match one of the authorized redirect URIs configured for your OAuth 2.0 client in the Google Cloud Console.
   */
  redirect_uri: string;
  /**
   * For the authorization code flow, this parameter must be set to `code`.
   */
  response_type: "code";
  /**
   * A space-delimited list of strings that define the specific Google API resources your application needs to access on the user's behalf.
   */
  scope: string;
  /**
   * The prompt parameter controls the user experience during the authorization flow.
   * - `consent`: The user is prompted to re-consent to the application's permissions.
   * - `select_account`: The user is prompted to select an account.
   */
  prompt: "consent" | "select_account";
  /**
   * Set this to `offline` if your application needs to obtain a refresh token.
   * A refresh token allows your application to acquire new access tokens even when the user is not actively present, enabling long-term access to Google APIs.
   */
  access_type: "online" | "offline";
};

type GoogleAuthBase = {
  /**
   * Your application's client ID, obtained from the Google Cloud Console.
   */
  client_id: string;
  /**
   * Your application's client secret, also obtained from the Google Cloud Console.
   */
  client_secret: string;
};

export type GoogleAuthAccessTokenRequest = GoogleAuthBase & {
  /**
   * This parameter must be set to `authorization_code` when exchanging an authorization code for an access token.
   */
  grant_type: "authorization_code";
  /**
   * The redirect URI that was used in the initial authorization request.
   * This must exactly match the URI configured in your Google Cloud Console project.
   */
  redirect_uri: string;
  /**
   * The authorization code that your application received from Google's authorization server after the user granted permission.
   */
  code: string;
};

export type GoogleAuthRefreshTokenRequest = GoogleAuthBase & {
  /**
   * This parameter must be set to `refresh_token` when exchanging a refresh token for an access token.
   */
  grant_type: "refresh_token";
  /**
   * The refresh token that was obtained during the initial authorization flow.
   */
  refresh_token: string;
};

export type GoogleOauthTokenError = {
  /**
   * A single ASCII error code that identifies the type of error.
   * This parameter is always present in an error response.
   */
  error: string;
  /**
   * A human-readable ASCII text providing additional information about the error.
   * This is intended for developers and should not be displayed directly to the end-user.
   */
  error_description?: string;
};

export type GoogleApiError = {
  /**
   * The error object.
   */
  error: {
    /**
     * The HTTP status code associated with the error.
     */
    code: number;
    /**
     * A human-readable description of the error.
     */
    message: string;
    /**
     * A machine-readable string that categorizes the specific cause of the error.
     */
    status: string;
    /**
     * Additional structured error information.
     */
    details?: unknown[];
  };
};

