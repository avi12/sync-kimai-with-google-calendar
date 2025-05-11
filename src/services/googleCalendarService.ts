import { isAuthenticated } from "./authService";
import { authState } from "@/storage";

// Define interface for Google Calendar items
interface GoogleCalendarItem {
  id: string;
  primary?: boolean;
  summary: string;
}

/**
 * Get the primary calendar ID for the authenticated user
 */
export async function getPrimaryCalendarId(): Promise<string | null> {
  try {
    // Check if authenticated
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      throw new Error("Not authenticated with Google");
    }

    // Get auth state
    const auth = await authState.getValue();
    if (!auth.token) {
      throw new Error("No authentication token available");
    }

    // Make API request to get calendar list
    const response = await fetch("https://www.googleapis.com/calendar/v3/users/me/calendarList", {
      headers: {
        Authorization: `Bearer ${auth.token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch calendars: ${response.statusText}`);
    }

    const data = await response.json();

    // Find primary calendar
    const primaryCalendar = data.items.find((calendar: GoogleCalendarItem) => calendar.primary);

    return primaryCalendar ? primaryCalendar.id : null;
  } catch (error) {
    console.error("Error getting primary calendar ID:", error);
    return null;
  }
}

/**
 * Create a calendar event
 */
export async function createCalendarEvent(
  calendarId: string,
  timeEntry: {
        project: string;
        description: string;
        startTime: string;
        endTime: string | null;
    }
): Promise<string | null> {
  try {
    // Check if authenticated
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      throw new Error("Not authenticated with Google");
    }

    // Get auth state
    const auth = await authState.getValue();
    if (!auth.token) {
      throw new Error("No authentication token available");
    }

    // Prepare event data
    const eventData = {
      summary: timeEntry.project,
      description: timeEntry.description,
      start: {
        dateTime: timeEntry.startTime
      },
      end: {
        dateTime: timeEntry.endTime || new Date().toISOString()
      }
    };

    // Make API request to create event
    const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(eventData)
    });

    if (!response.ok) {
      throw new Error(`Failed to create event: ${response.statusText}`);
    }

    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error("Error creating calendar event:", error);
    return null;
  }
}
