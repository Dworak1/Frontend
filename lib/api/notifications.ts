import type { KyInstance } from "ky";
import type { Notification } from "@/lib/types/api";
import { unwrap } from "./client";

export async function listNotifications(
  api: KyInstance,
): Promise<Notification[]> {
  return unwrap<Notification[]>(api.get("notifications"));
}

export async function markAllRead(api: KyInstance): Promise<void> {
  await api.patch("notifications/read-all").json();
}

export async function subscribePush(
  api: KyInstance,
  subscription: PushSubscriptionJSON,
): Promise<void> {
  await api
    .post("notifications/push/subscribe", { json: { subscription } })
    .json();
}

export async function unsubscribePush(
  api: KyInstance,
  endpoint: string,
): Promise<void> {
  await api
    .post("notifications/push/unsubscribe", { json: { endpoint } })
    .json();
}
