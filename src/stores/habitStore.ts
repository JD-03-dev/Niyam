import { create } from 'zustand';
import type { Habit, NewHabitInput } from '@/types/habit';
import * as habitService from '@/services/habitService';
import { sortHabits } from '@/utils/habitUtils';

interface HabitState {
  habits: Habit[];
  isLoading: boolean;
  error: string | null;

  fetchHabits: (userId: string) => Promise<void>;
  addHabit: (userId: string, input: NewHabitInput) => Promise<Habit>;
  updateHabit: (
    userId: string,
    habitId: string,
    updates: Partial<Omit<Habit, 'id' | 'userId' | 'createdAt'>>,
  ) => Promise<void>;
  deleteHabit: (userId: string, habitId: string) => Promise<void>;
  clearHabits: () => void;
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  isLoading: false,
  error: null,

  fetchHabits: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const habits = await habitService.fetchHabits(userId);
      set({ habits: sortHabits(habits), isLoading: false });
    } catch (e: any) {
      set({ error: e.message, isLoading: false });
    }
  },

  addHabit: async (userId, input) => {
    const habit = await habitService.addHabit(userId, input);
    set((state) => ({ habits: sortHabits([...state.habits, habit]) }));
    return habit;
  },

  updateHabit: async (userId, habitId, updates) => {
    await habitService.updateHabit(userId, habitId, updates);
    set((state) => ({
      habits: state.habits.map((h) =>
        h.id === habitId ? { ...h, ...updates } : h,
      ),
    }));
  },

  deleteHabit: async (userId, habitId) => {
    await habitService.deleteHabit(userId, habitId);
    set((state) => ({
      habits: state.habits.filter((h) => h.id !== habitId),
    }));
  },

  clearHabits: () => set({ habits: [], error: null }),
}));
