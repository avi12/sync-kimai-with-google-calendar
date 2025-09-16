import { mount } from "svelte";
import App from "./App.svelte";
import { googleAuthStorage, googleUserStorage, kimaiAuthStorage, settingsStorage } from "@/lib/shared-storage";

const elParent = document.querySelector("#app");

if (elParent) {
  mount(App, {
    target: elParent,
    props: {
      pAuthGoogle: await googleAuthStorage.getValue(),
      pUserGoogle: await googleUserStorage.getValue(),
      pAuthKimai: await kimaiAuthStorage.getValue(),
      pSettings: await settingsStorage.getValue()
    }
  }
  );
}
