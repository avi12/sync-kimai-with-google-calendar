import { mount, unmount } from "svelte";
import CsUiNavbarIndicator from "@/entrypoints/kimai-navbar.content/CsUiNavbarIndicator.svelte";
import { Status } from "@/lib/kimai/status";
import { MessageType, sendMessage } from "@/lib/messaging";

function getAnchor() {
  return document.querySelector("a[href*=create], a[href*=stop]")?.closest("ul")?.parentElement;
}

export default defineContentScript({
  cssInjectionMode: "ui",
  matches: [],
  async main(ctx) {
    const isHasTimesheetTable = Boolean(document.querySelector("table[data-reload-event]"));
    if (isHasTimesheetTable) {
      return;
    }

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

    const ui = await createShadowRootUi(ctx, {
      name: "kimai-google-calendar-navbar",
      position: "inline",
      append: "first",
      anchor,
      async onMount(container) {
        let initialStatus = Status.READY;

        try {
          const tokenResponse = await sendMessage(MessageType.VERIFY_GOOGLE_TOKEN);
          const isTokenValid = tokenResponse.success;
          if (!isTokenValid) {
            initialStatus = Status.RE_AUTH_GOOGLE;
          }
        } catch {
          initialStatus = Status.ERROR;
        }

        return mount(CsUiNavbarIndicator, {
          target: container,
          props: {
            initialStatus,
            elUl: anchor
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

    ctx.onInvalidated(() => {
    });
  }
});