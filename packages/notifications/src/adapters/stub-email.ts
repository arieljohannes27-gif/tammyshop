import type { NotifyPayload, NotifyPort, NotifyResult } from "../types";

/** Stub email — logs only until an email adapter is configured. */
export function createStubEmailAdapter(): NotifyPort {
  return {
    async send(payload: NotifyPayload): Promise<NotifyResult> {
      if (payload.channel !== "EMAIL") {
        return { channel: payload.channel, delivered: false, error: "WRONG_ADAPTER" };
      }
      console.info("[notify:email:stub]", {
        userId: payload.userId,
        title: payload.title,
        template: payload.template,
      });
      return { channel: "EMAIL", delivered: false, provider: "stub", error: "NOT_CONFIGURED" };
    },
  };
}
