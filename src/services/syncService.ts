import { isAuthenticated } from "./authService";
import {
  authState,
  googleCalendarConfig,
  kimaiCredentials,
  timeEntries,
  type TimeEntry,
  type KimaiCredentials,
  type GoogleCalendarConfig // Import GoogleCalendarConfig type
} from "@/storage";

/**
 * Synchronize time entries between Kimai and Google Calendar
 */
export async function syncTimeEntries(): Promise<void> {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      throw new Error("Not authenticated with Google");
    }

    const auth = await authState.getValue();
    const config = await googleCalendarConfig.getValue(); // Contains calendarId and eventColorId
    const creds = await kimaiCredentials.getValue();

    if (!config.calendarId) {
      throw new Error("Google Calendar ID not configured");
    }

    if (!creds.instanceUrl || !creds.username || !creds.password) {
      throw new Error("Kimai credentials (URL, username, or password) are not configured.");
    }
    if (!creds.isValidated) {
      throw new Error("Kimai credentials are not validated. Please check settings.");
    }

    console.log("Fetching enriched Kimai time entries...");
    const kimaiEntries = await fetchKimaiTimeEntries(creds);

    if (kimaiEntries.length === 0) {
      console.log("No Kimai entries to sync.");
      return;
    }

    console.log(`Fetched ${kimaiEntries.length} Kimai entries, proceeding to sync with Google Calendar.`);
    // Pass the whole config object, or specific properties needed
    const syncedEntries = await syncEntriesToGoogleCalendar(kimaiEntries, config, auth.token);

    await timeEntries.setValue(syncedEntries);
    console.log("Time entries synchronization process completed.");
  } catch (error) {
    console.error("Error synchronizing time entries:", error);
    throw error;
  }
}

interface RawKimaiTimesheetEntry {
  id: number | string;
  project: number;
  activity: number;
  description?: string;
  begin: string;
  end?: string | null;
  duration?: number | null;
}

interface RawKimaiProjectDetail {
  id: number | string;
  name: string;
  parentTitle?: string;
}

interface RawKimaiActivityDetail {
  id: number | string;
  name: string;
}

async function fetchKimaiTimeEntries(creds: KimaiCredentials): Promise<TimeEntry[]> {
  if (!creds.instanceUrl || !creds.username || !creds.password) {
    throw new Error("Kimai credentials not fully configured for fetching.");
  }
  if (!creds.isValidated) {
    throw new Error("Kimai credentials are not validated.");
  }

  console.log("Fetching last 2 time entries from Kimai:", creds.instanceUrl);
  const queryParams = new URLSearchParams({
    orderBy: "begin",
    order: "DESC",
    size: "2"
  });
  const timesheetsApiUrl = `${creds.instanceUrl}/api/timesheets?${queryParams.toString()}`;

  let rawTimesheetEntries: RawKimaiTimesheetEntry[];
  try {
    const timesheetResponse = await fetch(timesheetsApiUrl, {
      method: "GET",
      headers: { "X-AUTH-USER": creds.username, "X-AUTH-TOKEN": creds.password, "Content-Type": "application/json" }
    });
    if (!timesheetResponse.ok) {
      const errorBody = await timesheetResponse.text();
      console.error("Kimai Timesheets API Error Body:", errorBody);
      throw new Error(
        `Kimai Timesheets API request failed: ${timesheetResponse.status} ${timesheetResponse.statusText}`
      );
    }
    rawTimesheetEntries = await timesheetResponse.json();
  } catch (error) {
    console.error("Failed to fetch initial Kimai timesheets:", error);
    throw error;
  }

  const enrichedEntries: TimeEntry[] = [];
  for (const rawEntry of rawTimesheetEntries) {
    let customerName: string | undefined;
    let projectName: string | undefined = `Project ID ${rawEntry.project}`;
    let activityName: string | undefined = `Activity ID ${rawEntry.activity}`;

    if (rawEntry.project) {
      try {
        const projectDetailsUrl = `${creds.instanceUrl}/api/projects/${rawEntry.project}`;
        const projectResponse = await fetch(projectDetailsUrl, {
          method: "GET",
          headers: { "X-AUTH-USER": creds.username, "X-AUTH-TOKEN": creds.password }
        });
        if (projectResponse.ok) {
          const projectData: RawKimaiProjectDetail = await projectResponse.json();
          projectName = projectData.name;
          customerName = projectData.parentTitle;
        } else {
          console.warn(`Failed to fetch project details for ID ${rawEntry.project}: ${projectResponse.status}`);
        }
      } catch (e) {
        console.warn(`Error fetching project details for ID ${rawEntry.project}:`, e);
      }
    }

    if (rawEntry.activity) {
      try {
        const activityDetailsUrl = `${creds.instanceUrl}/api/activities/${rawEntry.activity}`;
        const activityResponse = await fetch(activityDetailsUrl, {
          method: "GET",
          headers: { "X-AUTH-USER": creds.username, "X-AUTH-TOKEN": creds.password }
        });
        if (activityResponse.ok) {
          const activityData: RawKimaiActivityDetail = await activityResponse.json();
          activityName = activityData.name;
        } else {
          console.warn(`Failed to fetch activity details for ID ${rawEntry.activity}: ${activityResponse.status}`);
        }
      } catch (e) {
        console.warn(`Error fetching activity details for ID ${rawEntry.activity}:`, e);
      }
    }

    enrichedEntries.push({
      id: rawEntry.id.toString(),
      project: projectName,
      customerName,
      projectName,
      activityName,
      description: rawEntry.description || "",
      startTime: rawEntry.begin,
      endTime: rawEntry.end !== undefined ? rawEntry.end : null,
      duration: rawEntry.duration !== undefined ? rawEntry.duration : null,
      synced: false
    });
  }
  return enrichedEntries;
}

async function syncEntriesToGoogleCalendar(
  entries: TimeEntry[],
  gCalConfig: GoogleCalendarConfig, // Pass the whole config object
  token?: string
): Promise<TimeEntry[]> {
  if (!token) {
    throw new Error("No authentication token available for Google Calendar");
  }
  if (!gCalConfig.calendarId) {
    throw new Error("Google Calendar ID not provided in configuration.");
  }

  console.log(`Syncing ${entries.length} entries to Google Calendar: ${gCalConfig.calendarId}`);
  const updatedEntries: TimeEntry[] = [];

  for (const entry of entries) {
    if (!entry.endTime) {
      console.log(`Skipping Kimai entry ID ${entry.id} as it is still ongoing (no end time).`);
      updatedEntries.push({ ...entry, synced: false });
      continue;
    }

    let eventSummary = "Kimai Entry";
    if (entry.projectName && entry.activityName) {
      eventSummary = `${entry.projectName}: ${entry.activityName}`;
      if (entry.customerName) {
        eventSummary = `${entry.customerName} / ${eventSummary}`;
      }
    } else if (entry.projectName) {
      eventSummary = entry.projectName;
      if (entry.customerName) {
        eventSummary = `${entry.customerName} / ${eventSummary}`;
      }
    } else {
      eventSummary = entry.project || "Kimai Task";
    }

    const eventDescription = `Kimai Entry ID: ${entry.id}\nCustomer: ${entry.customerName || "N/A"}\nProject: ${
      entry.projectName || entry.project || "N/A"
    }\nActivity: ${entry.activityName || "N/A"}\nDescription: ${entry.description || ""}`;

    interface GoogleCalendarEventPayload {
      summary: string;
      description: string;
      start: { dateTime: string };
      end: { dateTime: string };
      extendedProperties: { private: { kimaiEntryId: string } };
      colorId?: string; // Optional colorId
    }

    const eventPayload: GoogleCalendarEventPayload = {
      summary: eventSummary,
      description: eventDescription,
      start: { dateTime: entry.startTime },
      end: { dateTime: entry.endTime }, // entry.endTime is guaranteed to be non-null here due to the check above
      extendedProperties: { private: { kimaiEntryId: entry.id } }
    };

    if (gCalConfig.eventColorId) {
      eventPayload.colorId = gCalConfig.eventColorId;
    }

    try {
      const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${gCalConfig.calendarId}/events`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(eventPayload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error(
          `Failed to create Google Calendar event for Kimai entry ${entry.id}:`,
          response.status,
          errorData
        );
        updatedEntries.push({ ...entry, synced: false });
        continue;
      }

      const createdEvent = await response.json();
      console.log(
        `Successfully created Google Calendar event for Kimai entry ${entry.id}. Event ID: ${createdEvent.id}`
      );
      updatedEntries.push({ ...entry, synced: true, eventId: createdEvent.id });
    } catch (error) {
      console.error(`Error syncing Kimai entry ${entry.id} to Google Calendar:`, error);
      updatedEntries.push({ ...entry, synced: false });
    }
  }
  return updatedEntries;
}
