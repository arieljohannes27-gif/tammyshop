import { prisma } from "@mitchellscab/database";
import type { NotifyPayload, NotifyPort, NotifyResult } from "../types";

export function createInAppNotifyAdapter(): NotifyPort {
  return {
    async send(payload: NotifyPayload): Promise<NotifyResult> {
      if (payload.channel !== "IN_APP") {
        return { channel: payload.channel, delivered: false, error: "WRONG_ADAPTER" };
      }
      try {
        await prisma.notification.create({
          data: {
            userId: payload.userId,
            type: "SYSTEM",
            title: payload.title,
            message: payload.message,
            link: payload.link || undefined,
          },
        });
        return { channel: "IN_APP", delivered: true, provider: "postgres" };
      } catch (e) {
        return {
          channel: "IN_APP",
          delivered: false,
          error: e instanceof Error ? e.message : "FAILED",
        };
      }
    },
  };
}
