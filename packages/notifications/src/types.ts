/** Notification port — A1. Channels plug in without changing Journey domain. */

export type NotifyChannel = "IN_APP" | "PUSH" | "SMS" | "WHATSAPP" | "EMAIL";

export type NotifyPayload = {
  /** Platform user — required for IN_APP; used as audit owner for SMS stubs. */
  userId: string;
  channel: NotifyChannel;
  title: string;
  message: string;
  link?: string | null;
  /** Template key for future SMS/WhatsApp/email providers */
  template?: string;
  data?: Record<string, unknown>;
};

export type NotifyResult = {
  channel: NotifyChannel;
  delivered: boolean;
  provider?: string;
  error?: string;
};

export interface NotifyPort {
  send(payload: NotifyPayload): Promise<NotifyResult>;
}
