export async function requestNotificationPermissions(): Promise<boolean> {
  return false;
}

export function parseReminderDateTime(dueDate: string, reminderTime: string): Date | null {
  return null;
}

export function parseTimeOfDay(timeStr: string): { hour: number; minute: number } | null {
  return null;
}

export async function scheduleTaskReminder(
  taskId: string,
  title: string,
  dueDate: string,
  reminderTime: string
): Promise<string | null> {
  return null;
}

export async function scheduleHabitReminder(
  habitId: string,
  name: string,
  reminderTime: string
): Promise<string | null> {
  return null;
}

export async function cancelNotification(notificationId: string): Promise<void> {}
