import type { NotifyPayload, NotifyPort, NotifyResult } from "../types";

/**
 * SMS stub (SJ1) — records intent until a real SMS provider is wired.
 * `data.toPhone` / `data.toName` identify the trusted contact.
 */
export function createStubSmsAdapter(): NotifyPort {
  return {
    async send(payload: NotifyPayload): Promise<NotifyResult> {
      if (payload.channel !== "SMS") {
        return { channel: payload.channel, delivered: false, error: "WRONG_ADAPTER" };
      }
      const to = payload.data?.toPhone || "unknown";
      console.info("[notify:sms-stub]", {
        to,
        toName: payload.data?.toName,
        title: payload.title,
        template: payload.template,
        link: payload.link,
      });
      return { channel: "SMS", delivered: true, provider: "stub-sms" };
    },
  };
}
