import { format, isToday, parseISO, differenceInDays, getISODay } from 'date-fns';

/** Returns today's date key in 'yyyy-MM-dd' format */
export function todayKey(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

/** Returns a date key for any Date object */
export function dateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Parse a 'yyyy-MM-dd' string back to a Date */
export function parseKey(key: string): Date {
  return parseISO(key);
}

/** Check if a date key represents today */
export function isKeyToday(key: string): boolean {
  return isToday(parseISO(key));
}

/**
 * Returns 0-indexed ISO weekday adjusted to our scheme:
 * 0=Monday, 1=Tuesday, ..., 5=Saturday, 6=Sunday
 */
export function currentWeekDay(): number {
  return getISODay(new Date()) - 1; // getISODay: Mon=1..Sun=7
}

export function weekDayForDate(date: Date): number {
  return getISODay(date) - 1;
}

/**
 * Returns true if a habit with the given activeDays should be done today.
 * activeDays: 0=Mon … 6=Sun
 */
export function isDueToday(activeDays: number[]): boolean {
  return activeDays.includes(currentWeekDay());
}

export function isDueOnDate(activeDays: number[], date: Date): boolean {
  return activeDays.includes(weekDayForDate(date));
}

/**
 * Calculates the current streak for a habit.
 * completedDates: sorted array of 'yyyy-MM-dd' date keys where habit was done.
 * activeDays: which days the habit is scheduled.
 * Streak doesn't break on non-scheduled days.
 */
export function calculateCurrentStreak(
  completedDates: string[],
  activeDays: number[],
): number {
  if (completedDates.length === 0) return 0;

  const sorted = [...completedDates].sort().reverse(); // most recent first
  const todayStr = todayKey();
  let streak = 0;
  let cursor = new Date();

  // Walk backwards from today, counting consecutive scheduled days that are completed
  while (true) {
    const curKey = dateKey(cursor);
    const dayOfWeek = weekDayForDate(cursor);

    if (!activeDays.includes(dayOfWeek)) {
      // Not scheduled — skip without breaking streak
      cursor.setDate(cursor.getDate() - 1);
      // Safety: don't go back more than 365 days
      if (differenceInDays(new Date(), cursor) > 365) break;
      continue;
    }

    if (sorted.includes(curKey)) {
      streak++;
    } else if (curKey === todayStr) {
      // Today's not done yet — don't break streak (habit is still pending)
    } else {
      // A scheduled day was missed — streak broken
      break;
    }

    cursor.setDate(cursor.getDate() - 1);
    if (differenceInDays(new Date(), cursor) > 365) break;
  }

  return streak;
}

/**
 * Calculates the longest historical streak for a habit.
 */
export function calculateLongestStreak(
  completedDates: string[],
  activeDays: number[],
): number {
  if (completedDates.length === 0) return 0;

  const sorted = [...completedDates].sort(); // oldest first
  let longest = 0;
  let current = 0;
  let prevDate: Date | null = null;

  for (const key of sorted) {
    const date = parseKey(key);
    if (prevDate === null) {
      current = 1;
    } else {
      const daysBetween = differenceInDays(date, prevDate);
      // Check if all days between prevDate and date that are scheduled were completed
      // Simple approach: if daysBetween is small, assume streak continues
      const gap = daysBetween - 1; // unscheduled days between
      const nonScheduledGap = countNonScheduledDays(prevDate, date, activeDays);
      if (daysBetween - nonScheduledGap <= 1) {
        current++;
      } else {
        current = 1;
      }
    }
    if (current > longest) longest = current;
    prevDate = date;
  }

  return longest;
}

function countNonScheduledDays(from: Date, to: Date, activeDays: number[]): number {
  let count = 0;
  const cursor = new Date(from);
  cursor.setDate(cursor.getDate() + 1);
  while (cursor < to) {
    if (!activeDays.includes(weekDayForDate(cursor))) count++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

/** Returns the last N date keys (inclusive of today) */
export function lastNDays(n: number): string[] {
  const days: string[] = [];
  const cursor = new Date();
  for (let i = 0; i < n; i++) {
    days.unshift(dateKey(new Date(cursor)));
    cursor.setDate(cursor.getDate() - 1);
  }
  return days;
}

/** Format a date key for display */
export function formatDateKey(key: string): string {
  return format(parseISO(key), 'EEE, MMM d');
}
