import { mount, unmount } from "svelte";
import CsUiNavbarIndicator from "./CsUiNavbarIndicator.svelte";
import { status, isCurrentlyTracking } from "@/lib/content-script-utils.svelte.js";
import { Status } from "@/lib/kimai/status";
import { sendMessage, MessageType } from "@/lib/messaging";

function getAnchor() {
  return document.querySelector("a[href*=create], a[href*=stop]")?.closest("ul");
}

export default defineContentScript({
  cssInjectionMode: "ui",
  matches: [],
  async main(ctx) {
    const isHasTimesheetTable = Boolean(document.querySelector("table[data-reload-event]"));
    if (isHasTimesheetTable) {
      return;
    }

    ctx.setInterval(() => {
      if (!browser.runtime.id) {
        status.value = Status.CONTEXT_DESTROYED;
      }
    }, 100);

    const anchor =
      getAnchor() ||
      (await new Promise<HTMLElement>(resolve => {
        const mo = new MutationObserver(() => {
          const el = getAnchor();
          if (el) {
            mo.disconnect();
            resolve(el);
          }
        });
        mo.observe(document, { childList: true, subtree: true });
      }));

    anchor.style.cssText = "display: flex; align-items: center; gap: 0.5rem;";

    let initialStatus = Status.READY;
    try {
      const verifyResp = await sendMessage(MessageType.VERIFY_GOOGLE_TOKEN);
      if (verifyResp.success && verifyResp.payload.valid) {
        initialStatus = isCurrentlyTracking(anchor) ? Status.TRACKING : Status.READY;
      } else {
        initialStatus = Status.RE_AUTH_GOOGLE;
      }
    } catch {
      initialStatus = Status.ERROR;
    }

    const ui = await createShadowRootUi(ctx, {
      name: "kimai-google-calendar-navbar",
      position: "inline",
      append: "first",
      anchor,
      async onMount(container) {
        return mount(CsUiNavbarIndicator, {
          target: container,
          props: {
            elUl: anchor,
            initialStatus
          }
        });
      },
      onRemove(instance) {
        if (instance) {
          unmount(instance);
        }
      }
    });

    ui.mount();
  }
});

