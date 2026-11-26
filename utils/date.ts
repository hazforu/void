export const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
];

export const MONTH_NAMES_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

export function formatLocalDate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const formatDateKey = formatLocalDate;

export function getTodayDateKey(): string {
  return formatLocalDate(new Date());
}

export function formatRelativeDayTag(createdAt?: string, fallback?: string): string {
  if (!createdAt) return fallback || '';
  const d = new Date(createdAt);
  if (isNaN(d.getTime())) return fallback || '';
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return 'TODAY';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'YESTERDAY';
  const sameYear = d.getFullYear() === now.getFullYear();
  return sameYear
    ? `${MONTH_NAMES[d.getMonth()].toUpperCase()} ${d.getDate()}`
    : `${MONTH_NAMES[d.getMonth()].toUpperCase()} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatRelativeTimeLabel(createdAt?: string, fallback?: string): string {
  if (!createdAt) return fallback || '';
  const d = new Date(createdAt);
  if (isNaN(d.getTime())) return fallback || '';
  const diffMs = Date.now() - d.getTime();
  if (diffMs >= 0 && diffMs < 60000) {
    return 'Just now';
  }
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  const hourStr = String(hours ? hours : 12);
  return `${hourStr}:${minutes} ${ampm}`;
}

export function parseDateStringToDate(str: string): Date {
  if (!str) return new Date();
  if (str.includes('-')) {
    const parts = str.split('-').map(Number);
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }
  return new Date();
}

export function getDaysDifference(dateStr1: string, dateStr2: string): number {
  try {
    const dt1 = parseDateStringToDate(dateStr1);
    const dt2 = parseDateStringToDate(dateStr2);
    dt1.setHours(0, 0, 0, 0);
    dt2.setHours(0, 0, 0, 0);
    const diff = dt2.getTime() - dt1.getTime();
    return Math.max(0, Math.round(diff / 86400000));
  } catch {
    return 0;
  }
}

export function getPastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatLocalDate(d);
}

export function getMondayOfWeek(d: Date = new Date()): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  return date;
}

export function isTaskDueToday(taskDueDate: string, todayStr: string = formatLocalDate()): boolean {
  if (!taskDueDate) return false;
  return taskDueDate === 'Today' || taskDueDate === todayStr;
}

export function isTaskOverdue(dueDate: string, completed?: boolean, todayStr: string = formatLocalDate()): boolean {
  if (completed || !dueDate) return false;
  if (dueDate === 'Today' || dueDate === 'Tomorrow' || dueDate === 'This Weekend' || dueDate === 'Upcoming') {
    return false;
  }
  return dueDate < todayStr;
}

export function formatTaskDueDateDisplay(dueDate: string): string {
  if (!dueDate) return '';
  if (dueDate === 'Today') return 'Today';
  if (dueDate === 'Tomorrow') return 'Tomorrow';
  const todayStr = formatLocalDate(new Date());
  const tm = new Date();
  tm.setDate(tm.getDate() + 1);
  const tmStr = formatLocalDate(tm);
  if (dueDate === todayStr) return 'Today';
  if (dueDate === tmStr) return 'Tomorrow';
  if (dueDate < todayStr) return 'Overdue';

  const parts = dueDate.split('-');
  if (parts.length === 3) {
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    if (y && m && d) {
      return `${MONTH_NAMES[m - 1]} ${d}`;
    }
  }
  return dueDate;
}

export function getNextRescheduleDate(currentDueDate: string): string {
  const now = new Date();
  const todayStr = formatLocalDate(now);
  const tm = new Date(now);
  tm.setDate(tm.getDate() + 1);
  const tmStr = formatLocalDate(tm);
  const up = new Date(now);
  up.setDate(up.getDate() + 7);
  const upStr = formatLocalDate(up);

  if (currentDueDate <= todayStr || currentDueDate === 'Today') {
    return tmStr;
  }
  if (currentDueDate === tmStr || currentDueDate === 'Tomorrow') {
    return upStr;
  }
  return todayStr;
}

export function resolveDueDateToIso(dueSelection: string, exactDate?: string): string {
  if (exactDate && exactDate.trim()) {
    return exactDate.trim();
  }
  const now = new Date();
  if (dueSelection === 'Today') {
    return formatLocalDate(now);
  }
  if (dueSelection === 'Tomorrow') {
    const tm = new Date(now);
    tm.setDate(tm.getDate() + 1);
    return formatLocalDate(tm);
  }
  if (dueSelection === 'This Weekend') {
    const day = now.getDay();
    const diff = day === 6 || day === 0 ? 0 : 6 - day;
    const sat = new Date(now);
    sat.setDate(sat.getDate() + diff);
    return formatLocalDate(sat);
  }
  if (dueSelection === 'Upcoming') {
    const up = new Date(now);
    up.setDate(up.getDate() + 7);
    return formatLocalDate(up);
  }
  return dueSelection;
}

export interface CalendarDay {
  year: number;
  month: number;
  day: number;
  dateStr: string;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export function getCalendarMatrix(year: number, month: number): CalendarDay[] {
  const matrix: CalendarDay[] = [];
  const firstDay = new Date(year, month, 1);
  const startingDayOfWeek = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const todayStr = formatLocalDate(new Date());

  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const m = month === 0 ? 11 : month - 1;
    const y = month === 0 ? year - 1 : year;
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    matrix.push({
      year: y,
      month: m,
      day: d,
      dateStr,
      isCurrentMonth: false,
      isToday: dateStr === todayStr
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    matrix.push({
      year,
      month,
      day: d,
      dateStr,
      isCurrentMonth: true,
      isToday: dateStr === todayStr
    });
  }

  const remaining = (7 - (matrix.length % 7)) % 7;
  for (let d = 1; d <= remaining; d++) {
    const m = month === 11 ? 0 : month + 1;
    const y = month === 11 ? year + 1 : year;
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    matrix.push({
      year,
      month,
      day: d,
      dateStr,
      isCurrentMonth: false,
      isToday: dateStr === todayStr
    });
  }

  return matrix;
}
