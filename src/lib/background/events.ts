import { authenticatedGoogleFetch } from "@/lib/background/auth";
import { formatGoogleApiError } from "@/lib/background/utils";
import { createGoogleCalendarEventApi, updateGoogleCalendarEventApi } from "@/lib/google-calendar";
import { getActivityById, getProjectById, getTimesheets } from "@/lib/kimai-api";
import {
  CreateCalendarEventPayload,
  KIMAI_EXT_PROP_KEY,
  MessageType,
  onMessage,
  UpdateCalendarEventByTimesheetIdPayload
} from "@/lib/messaging";
import { settingsStorage } from "@/lib/shared-storage";
import {
  Activity,
  ApiResponse,
  AsSearchParams,
  CalendarEvent,
  CalendarListRequest,
  CalendarListResponse,
  EventInsertBody,
  EventsDeleteRequest,
  EventsListRequest,
  EventsListResponse,
  Project,
  TimesheetEntity
} from "@/lib/types";

async function searchGoogleCalendarEventByTimesheetId(
  calendarId: string,
  timesheetId: string
): ApiResponse<{ event: CalendarEvent }> {
  const searchParams: AsSearchParams<EventsListRequest> = {
    privateExtendedProperty: `${KIMAI_EXT_PROP_KEY}=${timesheetId}`,
    singleEvents: "true"
  };
  const response = await authenticatedGoogleFetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?${new URLSearchParams(searchParams)}`,
    {}
  );
  if (!response.ok) {
    return { success: false, error: "Could not find Google Calendar event." };
  }
  const data: EventsListResponse = await response.json();
  if (data.items.length === 0) {
    return { success: false, error: "Could not find Google Calendar event." };
  }
  const [first] = data.items;
  return {
    success: true,
    payload: {
      event: {
        id: first.id,
        summary: first.summary,
        htmlLink: first.htmlLink,
        updated: first.updated,
        start: first.start,
        end: first.end
      }
    }
  };
}

function getTodayStartISO({ type }: { type: "google" | "kimai" }) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  const datetime = new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    fractionalSecondDigits: 3,
    hour12: false,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
  })
    .format(date)
    .replace(" ", "T").split(",")[0];
  if (type === "kimai") {
    return datetime;
  }
  return datetime + "Z";
}

async function listCreatedEvents(calendarId: string): ApiResponse<CalendarEvent[]> {
  const searchParams: AsSearchParams<EventsListRequest> = {
    timeMin: getTodayStartISO({ type: "google" }),
    privateExtendedProperty: `type=${KIMAI_EXT_PROP_KEY}`
  };

  const response = await authenticatedGoogleFetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?${new URLSearchParams(searchParams)}`,
    {}
  );

  if (!response.ok) {
    return { success: false, error: "Could not list created events." };
  }
  const responseData: EventsListResponse = await response.json();
  return { success: true, payload: responseData.items };
}

function buildEventInsertBody({
  timesheet,
  project,
  activity,
  eventPrefix,
  eventColorId
}: {
  timesheet: TimesheetEntity;
  project: Project;
  activity: Activity;
  eventPrefix: string;
  eventColorId: number;
}): EventInsertBody {
  const projectName = project.name ?? "";
  const activityName = activity.name ?? "";
  return {
    summary: `${eventPrefix}${projectName} / ${activityName}`,
    description: timesheet.description || "",
    start: { dateTime: timesheet.begin },
    end: { dateTime: timesheet.end ?? timesheet.begin },
    extendedProperties: {
      private: {
        [KIMAI_EXT_PROP_KEY]: String(timesheet.id),
        type: KIMAI_EXT_PROP_KEY,
        projectName: String(projectName),
        activityName: String(activityName),
        projectId: String(timesheet.project),
        activityId: String(timesheet.activity),
        tags: timesheet.tags.join(","),
        rate: String(timesheet.rate),
        billable: String(timesheet.billable)
      }
    },
    colorId: String(eventColorId)
  };
}

async function createCalendarEventFromTimesheet({
  timesheet,
  project,
  activity
}: CreateCalendarEventPayload): ApiResponse<{ event: CalendarEvent }> {
  const { calendarId, eventPrefix = "", eventColorId } = await settingsStorage.getValue();
  if (!calendarId) {
    return { success: false, error: "No calendar selected in settings." };
  }
  const event: EventInsertBody = buildEventInsertBody({ timesheet, project, activity, eventPrefix, eventColorId });

  const result = await createGoogleCalendarEventApi({
    calendarId,
    event,
    authenticatedGoogleFetch
  });

  if (!result.success) {
    return { success: false, error: result.error };
  }
  return { success: true, payload: { event: result.payload } };
}

async function updateCalendarEventFromTimesheet(eventId: string, {
  timesheet,
  project,
  activity
}: UpdateCalendarEventByTimesheetIdPayload): ApiResponse<{ event: CalendarEvent }> {
  const { calendarId, eventPrefix = "", eventColorId } = await settingsStorage.getValue();
  if (!calendarId) {
    return { success: false, error: "No calendar selected in settings." };
  }
  const event: EventInsertBody = buildEventInsertBody({ timesheet, project, activity, eventPrefix, eventColorId });

  const result = await updateGoogleCalendarEventApi({
    calendarId,
    event,
    authenticatedGoogleFetch,
    eventId: eventId
  });
  if (!result.success) {
    return { success: false, error: result.error };
  }
  return { success: true, payload: { event: result.payload } };
}

export function registerEventListeners() {
  onMessage(MessageType.CREATE_CALENDAR_EVENT, async ({ data }) => {
    const { calendarId } = await settingsStorage.getValue();
    if (!calendarId) {
      return { success: false, error: "No calendar selected in settings." };
    }
    const existing = await searchGoogleCalendarEventByTimesheetId(calendarId, String(data.timesheet.id));
    if (existing.success && existing.payload.event.id) {
      return updateCalendarEventFromTimesheet(existing.payload.event.id, data);
    }
    return createCalendarEventFromTimesheet(data);
  });

  onMessage(MessageType.UPDATE_CALENDAR_EVENT_BY_TIMESHEET_ID, async ({ data }) => {
    try {
      const { calendarId } = await settingsStorage.getValue();
      if (!calendarId) {
        return { success: false, error: "No calendar selected in settings." };
      }

      const existing = await searchGoogleCalendarEventByTimesheetId(calendarId, data.timesheet.id.toString());
      if (!existing.success || !existing.payload.event.id) {
        return { success: false, error: "No calendar event found for timesheet to update." };
      }

      const project = await getProjectById(data.timesheet.project);
      const activity = await getActivityById(data.timesheet.activity);

      if (!project || !activity) {
        return { success: false, error: "Missing project or activity data for timesheet." };
      }

      return updateCalendarEventFromTimesheet(existing.payload.event.id, {
        timesheet: data.timesheet,
        project,
        activity
      });
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err), payload: {} };
    }
  });

  onMessage(MessageType.LIST_CREATED_EVENTS, async () => {
    try {
      const { calendarId } = await settingsStorage.getValue();
      if (!calendarId) {
        return { success: false, error: "No calendar selected in settings." };
      }

      const existingEventsResult = await listCreatedEvents(calendarId);
      if (!existingEventsResult.success) {
        return { success: false, error: existingEventsResult.error };
      }
      return { success: true, payload: { events: existingEventsResult.payload } };
    } catch (e: unknown) {
      return { success: false, error: e instanceof Error ? e.message : String(e) };
    }
  });

  onMessage(MessageType.DELETE_CALENDAR_EVENT_BY_TIMESHEET_ID, async ({ data }) => {
    try {
      const { calendarId } = await settingsStorage.getValue();
      if (!calendarId) {
        return { success: false, error: "No calendar selected in settings." };
      }

      const existing = await searchGoogleCalendarEventByTimesheetId(calendarId, data.timesheetId);
      if (!existing.success || !existing.payload.event.id) {
        return { success: false, error: "No calendar event found for timesheet." };
      }

      const searchParams: AsSearchParams<EventsDeleteRequest> = {
        sendUpdates: "none"
      };

      const response = await authenticatedGoogleFetch(
        `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${
          existing.payload.event.id
        }?${new URLSearchParams(searchParams)}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        const error = await formatGoogleApiError(response);
        return { success: false, error };
      }

      return { success: true, payload: {} };
    } catch (e: unknown) {
      return { success: false, error: e instanceof Error ? e.message : String(e) };
    }
  });

  onMessage(MessageType.DELETE_CALENDAR_EVENT_BY_EVENT_ID, async ({ data }) => {
    try {
      const { calendarId } = await settingsStorage.getValue();
      if (!calendarId) {
        return { success: false, error: "No calendar selected in settings." };
      }

      const searchParams: AsSearchParams<EventsDeleteRequest> = {
        sendUpdates: "none"
      };

      const response = await authenticatedGoogleFetch(
        `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${data.eventId}?${new URLSearchParams(
          searchParams
        )}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        const error = await formatGoogleApiError(response);
        return { success: false, error };
      }

      return { success: true, payload: {} };
    } catch (e: unknown) {
      return { success: false, error: e instanceof Error ? e.message : String(e) };
    }
  });

  onMessage(MessageType.LIST_GOOGLE_CALENDARS, async () => {
    const searchParams: AsSearchParams<CalendarListRequest> = {
      minAccessRole: "writer"
    };
    const response = await authenticatedGoogleFetch(
      `https://www.googleapis.com/calendar/v3/users/me/calendarList?${new URLSearchParams(searchParams)}`,
      {}
    );
    if (!response.ok) {
      const error = await formatGoogleApiError(response);
      return { success: false, error };
    }
    const data: CalendarListResponse = await response.json();
    const calendars = data.items.map(item => ({ id: item.id, summary: item.summary }));
    return { success: true, payload: { calendars } };
  });

  onMessage(MessageType.SYNC_TODAYS_TIMESHEETS, async () => {
    try {
      const { calendarId } = await settingsStorage.getValue();
      if (!calendarId) {
        return { success: false, error: "No calendar selected in settings." };
      }

      const timesheets = await getTimesheets({ begin: getTodayStartISO({ type: "kimai" }), active: "0" });
      const foundEvents: CalendarEvent[] = [];

      for (const timesheet of timesheets) {
        const existingEvent = await searchGoogleCalendarEventByTimesheetId(calendarId, String(timesheet.id));

        if (existingEvent.success) {
          foundEvents.push(existingEvent.payload.event);
        } else {
          // If event not found, create it
          const project = await getProjectById(timesheet.project);
          const activity = await getActivityById(timesheet.activity);

          if (project && activity) {
            const createdEventResult = await createCalendarEventFromTimesheet({ timesheet, project, activity });
            if (createdEventResult.success) {
              foundEvents.push(createdEventResult.payload.event);
            }
          }
        }
      }
      return { success: true, payload: { events: foundEvents } };
    } catch (e: unknown) {
      return { success: false, error: e instanceof Error ? e.message : String(e) };
    }
  });
}
