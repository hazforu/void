export async function requestNotificationPermissions(): Promise<boolean> {
  return false;
}

export function parseReminderDateTime(
  _dueDate: string,
  _reminderSetting: string,
  _taskTime?: string
): Date | null {
  return null;
}

export function parseTimeOfDay(_timeStr: string): { hour: number; minute: number } | null {
  return null;
}

export async function scheduleTaskReminder(
  _taskId: string,
  _title: string,
  _dueDate: string,
  _reminderSetting: string,
  _taskTime?: string
): Promise<string | null> {
  return null;
}

export async function scheduleHabitReminder(
  _habitId: string,
  _name: string,
  _reminderTime: string
): Promise<string | null> {
  return null;
}

export async function cancelNotification(_notificationId: string): Promise<void> {}

export async function cancelAllScheduledNotifications(): Promise<void> {}
