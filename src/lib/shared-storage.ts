import { storage } from "#imports";
import { GoogleAuth, GoogleUser, KimaiAuth, Settings } from "@/lib/types";

export const settingsStorage = storage.defineItem<Settings>("local:settings", {
  fallback: {
    calendarId: "",
    eventPrefix: "",
    eventColorId: 0
  }
});
export const kimaiAuthStorage = storage.defineItem<KimaiAuth>("local:kimaiAuth", {
  fallback: {
    instanceUrl: ""
  }
});
export const googleAuthStorage = storage.defineItem<GoogleAuth>("local:googleAuth");
export const googleUserStorage = storage.defineItem<GoogleUser>("local:googleUser");
