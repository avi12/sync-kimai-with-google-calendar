import { defineBackground } from "wxt/utils/define-background";
import { registerAuthListeners } from "@/lib/background/auth";
import { registerEventListeners } from "@/lib/background/events";

export default defineBackground(() => {
  registerAuthListeners();
  registerEventListeners();
});

