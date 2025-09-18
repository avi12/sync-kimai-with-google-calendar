import { Status } from "@/lib/kimai/status";

export const status = $state<{ value: Status }>({ value: Status.READY });
export const statusMultiple = $state<{ value: Record<string, Status> }>({ value: {} });

/**
 * Returns true if the Kimai UI is currently tracking a timesheet.
 * @param elUl The UL element containing the navbar actions.
 */
export function isCurrentlyTracking(elUl: HTMLElement): boolean {
  const elStop = elUl.querySelector("a[href*=stop]");
  if (!elStop) {
    return false;
  }
  const elStopContainer = elStop.closest("li");
  if (!elStopContainer) {
    return false;
  }
  const { display } = getComputedStyle(elStopContainer);
  return display !== "none";
}

