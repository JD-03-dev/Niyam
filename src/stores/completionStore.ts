import { create } from 'zustand';
import * as completionService from '@/services/completionService';
import { buildWidgetCache, saveWidgetCache } from '@/services/widgetCache';
import { todayKey, isDueToday } from '@/utils/dateUtils';
import { getHabitColor } from '@/utils/habitUtils';
import type { Habit } from '@/types/habit';

// We import requestWidgetUpdate lazily to avoid import errors on web/iOS
let requestWidgetUpdate: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  requestWidgetUpdate = require('react-native-android-widget').requestWidgetUpdate;
} catch {
  // Not available on iOS/web — no-op
}

interface CompletionState {
  /** today's completions: habitId -> completed */
  todayCompletions: Record<string, boolean>;
  isLoading: boolean;
  /** Load today's completions from Firestore */
  loadToday: (userId: string) => Promise<void>;
  /** Toggle a habit completion and sync to Firestore + widget */
  toggleHabit: (userId: string, habit: Habit, allTodayHabits: Habit[]) => Promise<void>;
  clearCompletions: () => void;
}

export const useCompletionStore = create<CompletionState>((set, get) => ({
  todayCompletions: {},
  isLoading: false,

  loadToday: async (userId) => {
    set({ isLoading: true });
    try {
      const data = await completionService.fetchCompletion(userId, todayKey());
      set({ todayCompletions: data?.habits ?? {}, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  toggleHabit: async (userId, habit, allTodayHabits) => {
    const current = get().todayCompletions;
    const newValue = !current[habit.id];
    const today = todayKey();

    // 1. Optimistic update in-store
    const updated = { ...current, [habit.id]: newValue };
    set({ todayCompletions: updated });

    // 2. Persist to Firestore (non-blocking)
    completionService
      .setHabitCompletion(userId, today, habit.id, newValue)
      .catch(console.error);

    // 3. Sync widget cache
    const widgetHabits = allTodayHabits.map((h) => ({
      id: h.id,
      name: h.name,
      emoji: h.emoji,
      color: getHabitColor(h),
    }));

    const cache = buildWidgetCache(today, widgetHabits, updated);
    await saveWidgetCache(cache);

    // 4. Tell Android to redraw all widgets
    if (requestWidgetUpdate) {
      try {
        // Update tile widgets
        requestWidgetUpdate({
          widgetName: 'HabitTileWidget',
          renderWidget: () => null, // actual render happens in task handler
        });
        // Update grid widget
        requestWidgetUpdate({
          widgetName: 'HabitGridWidget',
          renderWidget: () => null,
        });
      } catch (e) {
        console.warn('[widgetSync] requestWidgetUpdate failed:', e);
      }
    }
  },

  clearCompletions: () => set({ todayCompletions: {} }),
}));
