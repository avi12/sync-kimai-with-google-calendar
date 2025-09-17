import { mount, unmount } from "svelte";
import CsUiNavbarIndicator from "./CsUiNavbarIndicator.svelte";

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
        return mount(CsUiNavbarIndicator, {
          target: container,
          props: {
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
  }
});
