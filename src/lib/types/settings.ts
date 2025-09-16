export type Settings = {
  /**
   * The ID of the Google Calendar to synchronize with.
   */
  calendarId: string;
  /**
   * The color ID to use for events created in Google Calendar.
   */
  eventColorId: number;
  /**
   * A prefix to add to the summary of events created in Google Calendar.
   */
  eventPrefix: string;
};
