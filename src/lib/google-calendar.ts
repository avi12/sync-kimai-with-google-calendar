import { HTTPMethod } from "http-method-enum";
import { ApiResponse, AsSearchParams, GoogleCalendarEvent } from "@/lib/types";
import { EventInsertBody, EventsInsertRequest, GoogleApiError } from "@/lib/types/google";

async function makeGoogleCalendarApiCall({
  url,
  method,
  event,
  authenticatedGoogleFetch
}: {
  url: string;
  method: HTTPMethod.POST | HTTPMethod.PUT;
  event: EventInsertBody;
  authenticatedGoogleFetch: (url: string, options: RequestInit) => Promise<Response>;
}): Promise<ApiResponse<GoogleCalendarEvent>> {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();

  event.start.timeZone ??= timeZone;
  event.end.timeZone ??= timeZone;

  const response = await authenticatedGoogleFetch(url, {
    method,
    body: JSON.stringify(event)
  });

  if (!response.ok) {
    let error: string;
    try {
      const errorJson: GoogleApiError = await response.json();
      error = errorJson.error.message;
    } catch {
      error = `Failed to ${method === HTTPMethod.PUT ? "update" : "create"} event`;
    }
    return { success: false, error };
  }
  const createdOrUpdatedEvent: GoogleCalendarEvent = await response.json();
  return { success: true, payload: createdOrUpdatedEvent };
}

export async function createGoogleCalendarEventApi({
  calendarId,
  event,
  authenticatedGoogleFetch,
  searchParams = {
    sendUpdates: "none",
    conferenceDataVersion: "1",
    supportsAttachments: "false"
  }
}: {
  calendarId: string;
  event: EventInsertBody;
  authenticatedGoogleFetch: (url: string, options: RequestInit) => Promise<Response>;
  searchParams?: AsSearchParams<EventsInsertRequest>;
}): ApiResponse<GoogleCalendarEvent> {
  return makeGoogleCalendarApiCall({
    url: `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?${new URLSearchParams(searchParams)}`,
    method: HTTPMethod.POST,
    event,
    authenticatedGoogleFetch
  });
}

export async function updateGoogleCalendarEventApi({
  calendarId,
  event,
  authenticatedGoogleFetch,
  eventId,
  searchParams = {
    sendUpdates: "none",
    conferenceDataVersion: "1",
    supportsAttachments: "false"
  }
}: {
  calendarId: string;
  event: EventInsertBody;
  authenticatedGoogleFetch: (url: string, options: RequestInit) => Promise<Response>;
  eventId: string;
  searchParams?: AsSearchParams<EventsInsertRequest>;
}): ApiResponse<GoogleCalendarEvent> {
  return makeGoogleCalendarApiCall({
    url: `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${eventId}?${new URLSearchParams(searchParams)}`,
    method: HTTPMethod.PUT,
    event,
    authenticatedGoogleFetch
  });
}

