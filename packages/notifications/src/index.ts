import type { NotifyChannel, NotifyPayload, NotifyPort, NotifyResult } from "./types";
import { createInAppNotifyAdapter } from "./adapters/in-app";
import { createStubEmailAdapter } from "./adapters/stub-email";
import { createStubSmsAdapter } from "./adapters/stub-sms";

const adapters: Partial<Record<NotifyChannel, NotifyPort>> = {
  IN_APP: createInAppNotifyAdapter(),
  EMAIL: createStubEmailAdapter(),
  SMS: createStubSmsAdapter(),
  // PUSH / WHATSAPP — plug adapters here later
};

export async function notify(payload: NotifyPayload): Promise<NotifyResult> {
  const adapter = adapters[payload.channel];
  if (!adapter) {
    return {
      channel: payload.channel,
      delivered: false,
      error: "CHANNEL_NOT_CONFIGURED",
    };
  }
  return adapter.send(payload);
}

/** Fan-out helper for Journey Engine hooks. */
export async function notifyUser(
  userId: string,
  title: string,
  message: string,
  opts?: { link?: string; channels?: NotifyChannel[] },
) {
  const channels = opts?.channels ?? ["IN_APP"];
  return Promise.all(
    channels.map((channel) =>
      notify({
        userId,
        channel,
        title,
        message,
        link: opts?.link,
      }),
    ),
  );
}

export type { NotifyChannel, NotifyPayload, NotifyPort, NotifyResult } from "./types";
