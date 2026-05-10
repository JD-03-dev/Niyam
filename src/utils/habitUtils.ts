import { HabitColors, HabitColorKey } from '@/constants/theme';
import type { Habit } from '@/types/habit';

/** Get the hex color for a habit */
export function getHabitColor(habit: Habit): string {
  return HabitColors[habit.color as HabitColorKey] ?? HabitColors.indigo;
}

/** Get a muted (semi-transparent) version of the habit color for backgrounds */
export function getHabitColorMuted(habit: Habit): string {
  const hex = getHabitColor(habit);
  return hex + '22'; // ~13% opacity
}

/** Sort habits by their `order` field */
export function sortHabits(habits: Habit[]): Habit[] {
  return [...habits].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** Filter habits that are due today based on activeDays */
export function filterDueToday(habits: Habit[], todayDayIndex: number): Habit[] {
  return habits.filter((h) => h.activeDays.includes(todayDayIndex));
}

/** Completion percentage for a list of habits */
export function completionRate(
  habitIds: string[],
  completions: Record<string, boolean>,
): number {
  if (habitIds.length === 0) return 0;
  const done = habitIds.filter((id) => completions[id]).length;
  return Math.round((done / habitIds.length) * 100);
}
