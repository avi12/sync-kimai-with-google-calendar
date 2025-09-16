import { kimaiAuthStorage } from "@/lib/shared-storage";
import {
  Activity,
  ActivityCollection,
  CustomerCollection,
  GetActivitiesParams,
  GetCustomersParams,
  GetProjectsParams,
  GetRecentTimesheetsParams,
  GetTimesheetsParams,
  Project,
  ProjectCollection,
  TimesheetCollectionExpanded,
  TimesheetEntity
} from "@/lib/types";

type KimaiApiParams =
  | GetActivitiesParams
  | GetCustomersParams
  | GetProjectsParams
  | GetRecentTimesheetsParams
  | GetTimesheetsParams
  | Record<string, never>;

/**
 * Fetches data from the Kimai API.
 * @param endpoint The API endpoint to fetch data from.
 * @param params The URL parameters to add to the request.
 * @returns A promise that resolves with the fetched data.
 * @throws An error if the API request fails.
 */
export async function kimaiApiFetch<T>(endpoint: string, params: KimaiApiParams = {}): Promise<T> {
  const searchParams = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)])
  );

  const { instanceUrl } = await kimaiAuthStorage.getValue();

  const response = await fetch(`${instanceUrl}/api/${endpoint}?${searchParams}`, {
    headers: {
      "X-AUTH-SESSION": "true"
    }
  });
  if (!response.ok) {
    throw new Error(`Kimai API request failed: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Returns a collection of timesheet records.
 * @param params The URL parameters to add to the request.
 * @returns A promise that resolves with a collection of timesheet records.
 */
export async function getTimesheets(params: GetTimesheetsParams = {}) {
  return kimaiApiFetch<TimesheetEntity[]>("timesheets", params);
}

/**
 * Returns the collection of active timesheet records.
 * @returns A promise that resolves with the active timesheet record, or null if there is none.
 */
export async function getActiveTimesheet() {
  const [activeTimesheet] = await kimaiApiFetch<TimesheetCollectionExpanded[]>(
    "timesheets/active"
  );
  return activeTimesheet || null;
}

/**
 * Returns one timesheet record.
 * @param id The ID of the timesheet record to fetch.
 * @returns A promise that resolves with the timesheet record.
 */
export async function getTimesheetById(id: number) {
  return kimaiApiFetch<TimesheetEntity>(`timesheets/${id}`);
}

/**
 * Returns a collection of activities.
 * @param params The URL parameters to add to the request.
 * @returns A promise that resolves with a collection of activity entities.
 */
export async function getActivities(params: GetActivitiesParams = {}) {
  return kimaiApiFetch<ActivityCollection[]>("activities", params);
}

/**
 * Returns one activity.
 * @param id The ID of the activity to fetch.
 * @returns A promise that resolves with the activity.
 */
export async function getActivityById(id: number) {
  return kimaiApiFetch<Activity>(`activities/${id}`);
}

/**
 * Returns a collection of projects.
 * @param params The URL parameters to add to the request.
 * @returns A promise that resolves with a collection of project entities.
 */
export async function getProjects(params: GetProjectsParams = {}) {
  return kimaiApiFetch<ProjectCollection[]>("projects", params);
}

/**
 * Returns one project.
 * @param id The ID of the project to fetch.
 * @returns A promise that resolves with the project.
 */
export async function getProjectById(id: number) {
  return kimaiApiFetch<Project>(`projects/${id}`);
}

/**
 * Returns a collection of customers.
 * @param params The URL parameters to add to the request.
 * @returns A promise that resolves with a collection of customer entities.
 */
export async function getCustomers(params: GetCustomersParams = {}) {
  return kimaiApiFetch<CustomerCollection[]>("customers", params);
}
