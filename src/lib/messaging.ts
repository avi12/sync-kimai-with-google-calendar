import { defineExtensionMessaging } from "@webext-core/messaging";
import { Activity, ApiResponse, CalendarEvent, GoogleCalendar, Project, TimesheetEntity } from "@/lib/types";

export enum MessageType {
  LIST_GOOGLE_CALENDARS = "LIST_GOOGLE_CALENDARS",
  LIST_CREATED_EVENTS = "LIST_CREATED_EVENTS",
  CREATE_CALENDAR_EVENT = "CREATE_CALENDAR_EVENT",
  VERIFY_GOOGLE_TOKEN = "VERIFY_GOOGLE_TOKEN",
  GOOGLE_AUTHENTICATION = "GOOGLE_AUTHENTICATION",
  DELETE_CALENDAR_EVENT_BY_EVENT_ID = "DELETE_CALENDAR_EVENT_BY_EVENT_ID",
  RETRY_PENDING_REQUESTS = "RETRY_PENDING_REQUESTS",
  SYNC_TODAYS_TIMESHEETS = "SYNC_TODAYS_TIMESHEETS",
  UPDATE_CALENDAR_EVENT_BY_TIMESHEET_ID = "UPDATE_CALENDAR_EVENT_BY_TIMESHEET_ID",
  DELETE_CALENDAR_EVENT_BY_TIMESHEET_ID = "DELETE_CALENDAR_EVENT_BY_TIMESHEET_ID",
  HEALTH_CHECK = "HEALTH_CHECK"
}

export const KIMAI_EXT_PROP_KEY = "kimaiTimesheetId";

export type CreateCalendarEventPayload = {
  timesheet: TimesheetEntity;
  project: Project;
  activity: Activity;
};
export type DeleteCalendarEventPayload = { eventId: string };
export type DeleteCalendarEventByTimesheetIdPayload = { timesheetId: string };
export type UpdateCalendarEventByTimesheetIdPayload = {
  timesheet: TimesheetEntity;
  project: Project;
  activity: Activity;
};

export interface ProtocolMap {
  [MessageType.LIST_GOOGLE_CALENDARS]: () => ListGoogleCalendarsResponse;
  [MessageType.LIST_CREATED_EVENTS]: () => ListCreatedEventsResponse;
  [MessageType.CREATE_CALENDAR_EVENT]: (payload: CreateCalendarEventPayload) => UpsertCalendarEventResponse;
  [MessageType.VERIFY_GOOGLE_TOKEN]: () => VerifyGoogleTokenResponse;
  [MessageType.GOOGLE_AUTHENTICATION]: () => GoogleAuthenticationResponse;
  [MessageType.DELETE_CALENDAR_EVENT_BY_EVENT_ID]: (payload: DeleteCalendarEventPayload) => DeleteCalendarEventResponse;
  [MessageType.DELETE_CALENDAR_EVENT_BY_TIMESHEET_ID]: (
    payload: DeleteCalendarEventByTimesheetIdPayload
  ) => DeleteCalendarEventResponse;
  [MessageType.RETRY_PENDING_REQUESTS]: () => RetryPendingRequestsResponse;
  [MessageType.SYNC_TODAYS_TIMESHEETS]: () => SyncTodaysTimesheetsResponse;
  [MessageType.UPDATE_CALENDAR_EVENT_BY_TIMESHEET_ID]: (
    payload: UpdateCalendarEventByTimesheetIdPayload
  ) => MessageResponse;
  [MessageType.HEALTH_CHECK]: () => void
}

export type MessageResponse<T = unknown> = { success: true; payload: T } | { success: false; error: string };

export type ListGoogleCalendarsResponse = MessageResponse<{ calendars: GoogleCalendar[] }>;
export type ListCreatedEventsResponse = MessageResponse<{ events: CalendarEvent[] }>;
export type UpsertCalendarEventResponse = ApiResponse<{ event: CalendarEvent }>;
export type VerifyGoogleTokenResponse = MessageResponse<{ valid: boolean }>;
export type GoogleAuthenticationResponse = MessageResponse<Record<string, never>>;
export type DeleteCalendarEventResponse = MessageResponse<Record<string, never>>;
export type RetryPendingRequestsResponse = MessageResponse<Record<string, never>>;
export type SyncTodaysTimesheetsResponse = MessageResponse<{ events: CalendarEvent[] }>;
export const { sendMessage, onMessage } = defineExtensionMessaging<ProtocolMap>();

