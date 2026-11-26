import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getSettings } from '@/constants/SettingsStore';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false
    })
  });
} catch {}

let channelConfigured = false;

async function configureAndroidChannel() {
  if (Platform.OS === 'android' && !channelConfigured) {
    try {
      if (typeof Notifications.setNotificationChannelAsync === 'function') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#D4A373'
        });
        channelConfigured = true;
      }
    } catch {}
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    await configureAndroidChannel();
    if (typeof Notifications.getPermissionsAsync !== 'function') {
      return false;
    }
    const settings = await Notifications.getPermissionsAsync();
    if (settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
      return true;
    }
    if (typeof Notifications.requestPermissionsAsync !== 'function') {
      return false;
    }
    const request = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true
      }
    });
    return request.granted || request.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL || false;
  } catch {
    return false;
  }
}

export function parseTimeOfDay(timeStr: string): { hour: number; minute: number } | null {
  if (!timeStr || timeStr === 'None' || timeStr === 'No Time') return null;
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const ampm = match[3] ? match[3].toUpperCase() : null;

  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;

  return { hour: hours, minute: minutes };
}

function getOffsetMinutes(reminderSetting: string): number | null {
  switch (reminderSetting) {
    case 'At time':
      return 0;
    case '15m before':
      return 15;
    case '1h before':
      return 60;
    case '1d before':
      return 1440;
    default:
      return null;
  }
}

export function parseReminderDateTime(
  dueDate: string,
  reminderSetting: string,
  taskTime?: string
): Date | null {
  if (!dueDate || !reminderSetting || reminderSetting === 'None' || reminderSetting === 'No Time') {
    return null;
  }

  let targetDate: Date;
  const now = new Date();
  if (dueDate === 'Today') {
    targetDate = new Date(now);
  } else if (dueDate === 'Tomorrow') {
    targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() + 1);
  } else if (dueDate === 'This Weekend') {
    targetDate = new Date(now);
    const day = targetDate.getDay();
    const diff = day === 6 || day === 0 ? 0 : 6 - day;
    targetDate.setDate(targetDate.getDate() + diff);
  } else if (dueDate === 'Upcoming') {
    targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() + 7);
  } else {
    const parts = dueDate.split('-');
    if (parts.length === 3) {
      targetDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    } else {
      targetDate = new Date(now);
    }
  }

  const directTime = parseTimeOfDay(reminderSetting);
  if (directTime) {
    targetDate.setHours(directTime.hour, directTime.minute, 0, 0);
  } else {
    const offsetMinutes = getOffsetMinutes(reminderSetting);
    if (offsetMinutes === null) return null;
    const baseTime = taskTime ? parseTimeOfDay(taskTime) : null;
    const hours = baseTime ? baseTime.hour : 9;
    const minutes = baseTime ? baseTime.minute : 0;
    targetDate.setHours(hours, minutes, 0, 0);
    targetDate.setMinutes(targetDate.getMinutes() - offsetMinutes);
  }

  if (targetDate.getTime() <= Date.now()) {
    return null;
  }

  return targetDate;
}

export async function scheduleTaskReminder(
  taskId: string,
  title: string,
  dueDate: string,
  reminderSetting: string,
  taskTime?: string
): Promise<string | null> {
  try {
    if (!getSettings().gentleRemindersEnabled) return null;
    const triggerDate = parseReminderDateTime(dueDate, reminderSetting, taskTime);
    if (!triggerDate) return null;

    const granted = await requestNotificationPermissions();
    if (!granted) return null;

    if (typeof Notifications.scheduleNotificationAsync !== 'function') {
      return null;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task Reminder',
        body: title,
        data: { taskId, type: 'task' }
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: 'default'
      }
    });
    return notificationId;
  } catch {
    return null;
  }
}

export async function scheduleHabitReminder(
  habitId: string,
  name: string,
  reminderTime: string
): Promise<string | null> {
  try {
    if (!getSettings().gentleRemindersEnabled) return null;
    const time = parseTimeOfDay(reminderTime);
    if (!time) return null;

    const granted = await requestNotificationPermissions();
    if (!granted) return null;

    if (typeof Notifications.scheduleNotificationAsync !== 'function') {
      return null;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Habit Reminder',
        body: name,
        data: { habitId, type: 'habit' }
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: time.hour,
        minute: time.minute,
        channelId: 'default'
      }
    });
    return notificationId;
  } catch {
    return null;
  }
}

export async function cancelNotification(notificationId: string): Promise<void> {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {}
}

export async function cancelAllScheduledNotifications(): Promise<void> {
  try {
    if (typeof Notifications.cancelAllScheduledNotificationsAsync === 'function') {
      await Notifications.cancelAllScheduledNotificationsAsync();
    }
  } catch {}
}
