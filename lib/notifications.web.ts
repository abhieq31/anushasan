import type { UserSettings } from "./types.ts";

export type NotificationPermissionState = "granted" | "denied" | "undetermined" | "unsupported";

export interface NotificationSyncResult {
  status: NotificationPermissionState;
  scheduledCount: number;
}

export async function getNotificationPermissionStatus(): Promise<NotificationPermissionState> {
  return "unsupported";
}

export async function syncDailyNotifications(
  _settings: UserSettings
): Promise<NotificationSyncResult> {
  return { status: "unsupported", scheduledCount: 0 };
}

export async function cancelDailyNotifications(): Promise<void> {
  // Web PWAs cannot schedule offline background daily alarms without a push server.
}
