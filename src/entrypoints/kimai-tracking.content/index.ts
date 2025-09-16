import { mount, unmount } from "svelte";
import CsUiRowTrackingIndicator from "./CsUiRowTrackingIndicator.svelte";
import { getActiveTimesheet, getActivityById, getProjectById, getTimesheetById, getTimesheets } from "@/lib/kimai-api";
import { MessageType, sendMessage } from "@/lib/messaging";

type TrackingStatus = "Tracking" | "Processing" | "Synced" | "Error";

interface TrackingState {
  timesheetId: string | null;
}

const TABLE_SELECTOR = "table[data-reload-event]";
const ROW_SELECTOR = (id: string) => `tr[data-href*='${id}']`;
const ACTIONS_CELL_SELECTOR = "td.actions";

export default defineContentScript({
  cssInjectionMode: "ui",
  matches: [],
  async main(ctx) {
    const isTableExists = Boolean(document.querySelector(TABLE_SELECTOR));
    if (!isTableExists) {
      return;
    }

    const mainAnchor = document.querySelector("a[href*=create], a[href*=stop]");
    if (!mainAnchor) {
      return;
    }
    const elNavBar = mainAnchor.closest("ul");
    if (!elNavBar) {
      return;
    }

    elNavBar.style.cssText = "display: flex; align-items: center;";
    const elReadyContainer = document.createElement("div");
    elReadyContainer.style.cssText = "display: flex; align-items: center; gap: 0.5em; color: white; margin-inline-end: 1em; font-size: 14.4px; text-transform: uppercase;";
    elReadyContainer.innerHTML = `<svg class="ready-icon" viewBox="0 0 24 24">
        <path fill="currentColor"
          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
      Ready to track`;
    elNavBar.prepend(elReadyContainer);

    let lastSyncedTimesheetId: string | null = null;
    const trackingState: TrackingState = { timesheetId: null };
    let modalClosedAndAwaitingTableRefresh: boolean = false;
    const mountedUis = new Map();

    const mountIndicator = async (timesheetId: string, status: TrackingStatus) => {
      const row = document.querySelector<HTMLTableRowElement>(ROW_SELECTOR(timesheetId));
      if (!row) {
        return;
      }

      const actionsCell = row.querySelector<HTMLElement>(ACTIONS_CELL_SELECTOR);
      if (!actionsCell) {
        return;
      }

      if (mountedUis.has(timesheetId)) {
        const existingUi = mountedUis.get(timesheetId);
        if (existingUi?.status === status) {
          return;
        }
        existingUi?.remove();
      }

      const ui = await createShadowRootUi(ctx, {
        name: `kimai-tracking-indicator-${timesheetId}`,
        position: "inline",
        anchor: actionsCell,
        onMount(container) {
          const svelteInstance = mount(CsUiRowTrackingIndicator, {
            target: container,
            props: { initialStatus: status, timesheetId }
          });
          container.dataset.kimaiIndicator = "true";
          container.dataset.timesheetId = timesheetId;
          return svelteInstance;
        },
        onRemove(app) {
          if (app) {
            unmount(app);
          }
        }
      });

      const uiWithState = Object.assign(ui, { status });

      uiWithState.mount();
      mountedUis.set(timesheetId, uiWithState);
    };

    const syncTimesheet = async (timesheetId: string) => {
      if (lastSyncedTimesheetId?.toString() === timesheetId) {
        return;
      }

      await mountIndicator(timesheetId, "Processing");

      try {
        const timesheetEntity = await getTimesheetById(Number(timesheetId));
        if (!timesheetEntity) {
          throw new Error("Timesheet not found for sync");
        }

        const [projectObj, activityObj] = await Promise.all([
          getProjectById(timesheetEntity.project),
          getActivityById(timesheetEntity.activity)
        ]);

        await sendMessage(MessageType.CREATE_CALENDAR_EVENT, {
          timesheet: timesheetEntity,
          project: projectObj,
          activity: activityObj
        });

        await mountIndicator(timesheetId, "Synced");
        lastSyncedTimesheetId = timesheetId;
      } catch {
        await mountIndicator(timesheetId, "Error");
      }
    };

    const updateUi = async () => {
      mountedUis.forEach((ui, id) => {
        if (!document.querySelector(ROW_SELECTOR(id))) {
          ui.remove();
          mountedUis.delete(id);
        }
      });

      const activeTimesheet = await getActiveTimesheet();
      const activeId = activeTimesheet?.id?.toString() ?? null;

      // Disconnect previous observers to avoid duplicates
      timesheetRowObserver.disconnect();

      // Observe all current timesheet rows for attribute changes
      document.querySelectorAll<HTMLElement>(`tr[data-href*='/timesheet/']`).forEach(row => {
        timesheetRowObserver.observe(row, { attributes: true, attributeFilter: TIMESHEET_ROW_ATTRIBUTES });
      });

      trackingState.timesheetId = activeId;

      if (activeId) {
        await mountIndicator(activeId.toString(), "Tracking");
      }
    };

    const TIMESHEET_ROW_ATTRIBUTES = [
      "data-begin",
      "data-end",
      "data-project",
      "data-activity",
      "data-description",
      "data-tags",
      "data-rate",
      "data-billable"
    ];

    const handleTimesheetModification = async (timesheetId: string) => {
      await mountIndicator(timesheetId, "Processing");
      try {
        const timesheet = await getTimesheetById(Number(timesheetId));
        const response = await sendMessage(MessageType.UPDATE_CALENDAR_EVENT_BY_TIMESHEET_ID, {
          timesheet,
          project: await getProjectById(timesheet.project),
          activity: await getActivityById(timesheet.activity)
        });
        if (response.success) {
          await mountIndicator(timesheetId, "Synced");
        } else {
          await mountIndicator(timesheetId, "Error");
          console.error("Failed to update calendar event:", response.error);
        }
      } catch (error) {
        await mountIndicator(timesheetId, "Error");
        console.error("Error handling timesheet modification:", error);
      }
    };

    const timesheetRowObserver = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes" && mutation.target instanceof HTMLElement) {
          const row = mutation.target;
          const timesheetIdMatch = row.dataset.href?.match(/\/timesheet\/(\d+)\/edit/);
          if (timesheetIdMatch) {
            const timesheetId = timesheetIdMatch[1];
            handleTimesheetModification(timesheetId);
          }
        }
      }
    });

    const handleTimesheetChange = async (previouslyTrackedId: string | null, currentActiveId: string | null) => {
      if (previouslyTrackedId && previouslyTrackedId !== currentActiveId) {
        await syncTimesheet(previouslyTrackedId);
      }
    };

    await updateUi();

    const isTableElement = (node: Node): boolean => {
      if (node.nodeType !== Node.ELEMENT_NODE) {
        return false;
      }
      const element = node as HTMLElement;
      return element.matches(TABLE_SELECTOR) || !!element.querySelector(TABLE_SELECTOR);
    };

    const observer = new MutationObserver(async mutations => {
      let tableChanged = false;

      for (const mutation of mutations) {
        if (mutation.type !== "childList") {
          continue;
        }
        const addedNodesContainTable = Array.from(mutation.addedNodes).some(isTableElement);
        const removedNodesContainTable = Array.from(mutation.removedNodes).some(isTableElement);
        const isTableMutation = addedNodesContainTable || removedNodesContainTable;
        const isTbodyMutation = (mutation.target as HTMLElement).matches("tbody");
        if (isTableMutation || isTbodyMutation) {
          tableChanged = true;
          break;
        }
      }

      if (!tableChanged) {
        return;
      }

      // --- Active Timesheet Tracking Logic ---
      const previouslyTrackedId = trackingState.timesheetId;
      const activeTimesheet = await getActiveTimesheet();
      const currentActiveId = activeTimesheet?.id?.toString() ?? null;

      await handleTimesheetChange(previouslyTrackedId, currentActiveId);

      trackingState.timesheetId = currentActiveId;
      await updateUi();

      // --- Timesheet Deletion Logic ---
      if (modalClosedAndAwaitingTableRefresh && timesheetIdToDelete) {
        const elRow = document.querySelector(ROW_SELECTOR(timesheetIdToDelete));
        if (!elRow) {
          const response = await sendMessage(MessageType.DELETE_CALENDAR_EVENT_BY_TIMESHEET_ID, {
            timesheetId: timesheetIdToDelete
          });
          if (!response.success) {
            console.error("Failed to delete calendar event:", response.error);
          }
        } else {
          console.log(`Timesheet row with ID ${timesheetIdToDelete} is still present after refresh.`);
        }
        timesheetIdToDelete = null;
        modalClosedAndAwaitingTableRefresh = false;
      }
    });

    observer.observe(document, { childList: true, subtree: true });

    // Global submit event listener for timesheets/{ID}/edit
    document.addEventListener(
      "submit",
      async e => {
        const target = e.target as HTMLFormElement;
        if (!target || !target.action) {
          return;
        }
        const url = new URL(target.action);

        const editMatch = /\/timesheet\/(\d+)\/edit$/.exec(url.pathname);
        if (editMatch) {
          const timesheetId = editMatch[1];
          await mountIndicator(timesheetId, "Processing");
          const timesheet = await getTimesheetById(Number(timesheetId));
          const response = await sendMessage(MessageType.UPDATE_CALENDAR_EVENT_BY_TIMESHEET_ID, {
            timesheet,
            project: await getProjectById(timesheet.project),
            activity: await getActivityById(timesheet.activity)
          });
          if (response.success) {
            await mountIndicator(timesheetId, "Synced");
            return;
          }
          await mountIndicator(timesheetId, "Error");
          console.error("Failed to update calendar event:", response.error);
          return;
        }

        if (url.pathname.endsWith("/timesheet/create")) {
          const activeTimesheets = await getActiveTimesheet();
          if (activeTimesheets) {
            return;
          }
          const recentTimesheets = await getTimesheets({ size: "1", order: "DESC" });
          if (!recentTimesheets || recentTimesheets.length === 0) {
            return;
          }
          const recent = recentTimesheets[0];
          const recentEntity = await getTimesheetById(Number(recent.id));
          await mountIndicator(recent.id.toString(), "Processing");
          try {
            const [projectObj, activityObj] = await Promise.all([
              getProjectById(recentEntity.project),
              getActivityById(recentEntity.activity)
            ]);
            await sendMessage(MessageType.CREATE_CALENDAR_EVENT, {
              timesheet: recentEntity,
              project: projectObj,
              activity: activityObj
            });
            await mountIndicator(recent.id.toString(), "Synced");
          } catch {
            await mountIndicator(recent.id.toString(), "Error");
          }
        }
      },
      { capture: true }
    );

    let timesheetIdToDelete: string | null = null;

    const modalObserver = new MutationObserver(async (mutations, observer) => {
      if (!timesheetIdToDelete) {
        return;
      }

      for (const mutation of mutations) {
        if (mutation.removedNodes.length <= 0) {
          continue;
        }
        const isModalRemoved = Array.from(mutation.removedNodes).some(node => {
          const element = node as HTMLElement;
          return element.nodeType === 1 && element.querySelector("[aria-modal]");
        });
        if (isModalRemoved) {
          observer.disconnect();
          modalClosedAndAwaitingTableRefresh = true;
          break;
        }
      }
    });

    document.addEventListener("click", async e => {
      const target = e.target as HTMLElement;
      const deleteLink = target.matches("a[data-event='kimai.timesheetDelete']");

      if (!deleteLink) {
        return;
      }

      const href = target.getAttribute("href");
      if (!href) {
        return;
      }

      const match = /\/timesheets\/(\d+)/.exec(href);
      if (!match) {
        return;
      }

      timesheetIdToDelete = match[1];
      modalObserver.observe(document, { childList: true, subtree: true });
    });
  }
});
