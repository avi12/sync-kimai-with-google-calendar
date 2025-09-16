import { MessageType, sendMessage } from "@/lib/messaging";
import { googleAuthStorage, googleUserStorage, settingsStorage } from "@/lib/shared-storage";
import { CalendarEvent, GoogleAuth, GoogleCalendar, GoogleUser, Settings } from "@/lib/types";

export const kimaiCredentials = $state({
  instanceUrl: ""
});
export const kimaiStatus = $state({
  error: "",
  status: "",
  showReauthenticationButton: false
});

export const googleUser = $state<{
  calendars: GoogleCalendar[];
  calendarId: string;
  createdEvents: CalendarEvent[];
  auth: GoogleAuth | null;
  user: GoogleUser | null;
  isTokenValid: boolean;
}>({
  calendars: [],
  calendarId: "",
  createdEvents: [],
  auth: null,
  user: null,
  isTokenValid: true
});

export const settings = $state<Settings>({
  calendarId: "",
  eventPrefix: "",
  eventColorId: 0
});

export async function verifyToken() {
  const response = await sendMessage(MessageType.VERIFY_GOOGLE_TOKEN);
  if (response.success) {
    googleUser.isTokenValid = response.payload.valid;
  }
}

googleAuthStorage.watch(async newValue => {
  // newValue: GoogleAuth | null
  googleUser.auth = newValue;
  if (newValue) {
    await loadCalendars();
  }
});

googleUserStorage.watch(newValue => {
  // newValue: GoogleUser | null
  googleUser.user = newValue;
});

settingsStorage.watch(async newValue => {
  // newValue: Settings | null
  if (newValue?.calendarId) {
    googleUser.calendarId = newValue.calendarId;
    await loadCreatedEvents();
  }

  if (newValue?.eventColorId) {
    settings.eventColorId = newValue.eventColorId;
  }

  if (newValue?.eventPrefix) {
    settings.eventPrefix = newValue.eventPrefix;
  }
});

export async function handleSignIn() {
  const response = await sendMessage(MessageType.GOOGLE_AUTHENTICATION);
  if (response.success) {
    kimaiStatus.showReauthenticationButton = false;
    await sendMessage(MessageType.RETRY_PENDING_REQUESTS);
  }
  return response;
}

export async function handleSignOut() {
  await googleAuthStorage.removeValue();
  await googleUserStorage.removeValue();
}

export async function loadCalendars() {
  const response = await sendMessage(MessageType.LIST_GOOGLE_CALENDARS);
  if (response.success) {
    googleUser.calendars = response.payload.calendars;
  } else {
    kimaiStatus.error = response.error;
  }
}

export async function loadCreatedEvents() {
  if (!googleUser.calendarId) {
    return;
  }
  const response = await sendMessage(MessageType.LIST_CREATED_EVENTS);
  if (response.success) {
    googleUser.createdEvents = response.payload.events;
  } else {
    kimaiStatus.error = response.error;
  }
}

export async function deleteEvent(eventId: string) {
  const response = await sendMessage(MessageType.DELETE_CALENDAR_EVENT_BY_EVENT_ID, { eventId });
  if (response.success) {
    await loadCreatedEvents();
  } else {
    kimaiStatus.error = response.error;
  }
}

export async function saveSettings() {
  await settingsStorage.setValue({
    calendarId: googleUser.calendarId,
    eventColorId: settings.eventColorId,
    eventPrefix: settings.eventPrefix
  });
}

export async function loadDynamicData() {
  if (!googleUser.auth) {
    return;
  }
  await verifyToken();
  if (!googleUser.isTokenValid) {
    return;
  }
  await loadCalendars();
  if (!googleUser.calendarId) {
    return;
  }
  await loadCreatedEvents();
}
