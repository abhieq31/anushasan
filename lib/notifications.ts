import * as Notifications from "expo-notifications";
import copy from "../data/copy.json";
import { isValidMilitaryTime } from "./storage.ts";
import type { UserSettings } from "./types.ts";

export type NotificationPermissionState = "granted" | "denied" | "undetermined" | "unsupported";

export interface NotificationSyncResult {
  status: NotificationPermissionState;
  scheduledCount: number;
}

function mapPermissionStatus(status: Notifications.PermissionStatus): NotificationPermissionState {
  if (status === Notifications.PermissionStatus.GRANTED) return "granted";
  if (status === Notifications.PermissionStatus.DENIED) return "denied";
  return "undetermined";
}

function parseMilitaryTime(hhmm: string, fallbackHour: number, fallbackMinute: number): {
  hour: number;
  minute: number;
} {
  if (!isValidMilitaryTime(hhmm)) {
    return { hour: fallbackHour, minute: fallbackMinute };
  }
  return {
    hour: Number.parseInt(hhmm.slice(0, 2), 10),
    minute: Number.parseInt(hhmm.slice(2, 4), 10),
  };
}

export async function getNotificationPermissionStatus(): Promise<NotificationPermissionState> {
  const res = await Notifications.getPermissionsAsync();
  return mapPermissionStatus(res.status);
}

export async function cancelDailyNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function syncDailyNotifications(
  settings: UserSettings
): Promise<NotificationSyncResult> {
  if (!settings.notificationsEnabled) {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const status = await getNotificationPermissionStatus();
    return { status, scheduledCount: 0 };
  }

  let current = await Notifications.getPermissionsAsync();
  if (current.status === Notifications.PermissionStatus.UNDETERMINED) {
    current = await Notifications.requestPermissionsAsync();
  }
  const mapped = mapPermissionStatus(current.status);
  if (mapped !== "granted") {
    return { status: mapped, scheduledCount: 0 };
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  const reveille = parseMilitaryTime(settings.reveilleTime, 6, 30);
  const report = parseMilitaryTime(settings.reportTime, 21, 0);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: copy.headings.orderOfTheDay,
      body: copy.notifications.reveilleBody,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: reveille.hour,
      minute: reveille.minute,
    },
  });

  await Notifications.scheduleNotificationAsync({
    content: {
      title: copy.headings.report,
      body: copy.notifications.reportBody,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: report.hour,
      minute: report.minute,
    },
  });

  return { status: "granted", scheduledCount: 2 };
}
