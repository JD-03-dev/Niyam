import { HabitColorKey } from '@/constants/theme';

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: HabitColorKey;
  /** 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun */
  activeDays: number[];
  /** User-defined sort order */
  order: number;
  createdAt: number; // epoch ms
  userId: string;
}

export type NewHabitInput = Omit<Habit, 'id' | 'createdAt' | 'userId' | 'order'>;

export interface DayCompletion {
  date: string; // 'yyyy-MM-dd'
  habits: Record<string, boolean>; // habitId -> completed
  userId: string;
}

export interface WidgetCacheData {
  date: string;
  habits: WidgetHabitEntry[];
}

export interface WidgetHabitEntry {
  id: string;
  name: string;
  emoji: string;
  color: string; // hex
  completed: boolean;
}

export interface WidgetTileMap {
  [widgetId: string]: string; // widgetId -> habitId
}
