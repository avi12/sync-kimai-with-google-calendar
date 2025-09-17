import { defineBackground } from "wxt/utils/define-background";
import { registerAuthListeners } from "@/lib/background/auth";
import { registerEventListeners } from "@/lib/background/events";
import { MessageType, onMessage } from "@/lib/messaging";

export default defineBackground(() => {
  registerAuthListeners();
  registerEventListeners();

  onMessage(MessageType.HEALTH_CHECK, () => {});
});

