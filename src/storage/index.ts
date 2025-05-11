// Define types
export interface AuthState {
  isAuthenticated: boolean;
  token?: string;
  expiresAt?: number;
  refreshToken?: string;
}

export interface GoogleCalendarConfig {
  calendarId?: string;
  syncEnabled?: boolean;
  eventColorId?: string; // Google Calendar colorId (string "1"-"11")
}

export interface KimaiCredentials {
  instanceUrl?: string;
  username?: string;
  password?: string;
  isValidated?: boolean;
  lastValidationError?: string;
}

export interface TimeEntry {
  id: string;
  project: string; // This can store the basic project name or ID from timesheet
  customerName?: string;
  projectName?: string; // More detailed project name from /api/project/{id}
  activityName?: string;
  description: string;
  startTime: string;
  endTime: string | null;
  duration: number | null;
  synced: boolean;
  eventId?: string;
}

// Default values
const DEFAULT_AUTH_STATE: AuthState = {
  isAuthenticated: false
};

const DEFAULT_GOOGLE_CALENDAR_CONFIG: GoogleCalendarConfig = {
  syncEnabled: false, // Explicitly set default
  eventColorId: undefined // Default to Google's default event color
};

const DEFAULT_KIMAI_CREDENTIALS: KimaiCredentials = {
  isValidated: false
};

const DEFAULT_TIME_ENTRIES: TimeEntry[] = [];

// Storage helper functions
export const authState = {
  async getValue(): Promise<AuthState> {
    return storage.getItem("local:authState", { fallback: DEFAULT_AUTH_STATE });
  },
  async setValue(value: AuthState): Promise<void> {
    await storage.setItem("local:authState", value);
  }
};

export const googleCalendarConfig = {
  async getValue(): Promise<GoogleCalendarConfig> {
    return storage.getItem("local:googleCalendarConfig", { fallback: DEFAULT_GOOGLE_CALENDAR_CONFIG });
  },
  async setValue(value: GoogleCalendarConfig): Promise<void> {
    await storage.setItem("local:googleCalendarConfig", value);
  }
};

export const kimaiCredentials = {
  async getValue(): Promise<KimaiCredentials> {
    return storage.getItem("local:kimaiCredentials", { fallback: DEFAULT_KIMAI_CREDENTIALS });
  },
  async setValue(value: KimaiCredentials): Promise<void> {
    await storage.setItem("local:kimaiCredentials", value);
  }
};

export const timeEntries = {
  async getValue(): Promise<TimeEntry[]> {
    return storage.getItem("local:timeEntries", { fallback: DEFAULT_TIME_ENTRIES });
  },
  async setValue(value: TimeEntry[]): Promise<void> {
    await storage.setItem("local:timeEntries", value);
  }
};
