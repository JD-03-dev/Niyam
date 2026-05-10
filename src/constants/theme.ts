// ─── App-wide theme constants ───────────────────────────────────────────────
// Keep in sync with tailwind.config.js

export const Colors = {
  bg: '#0F0F14',
  surface: '#1A1A24',
  surface2: '#252533',
  border: '#2E2E3E',
  text: '#FFFFFF',
  textMuted: '#9999B3',
  textDim: '#5A5A7A',
  primary: '#6C63FF',
  primaryLight: '#8B83FF',
  primaryDark: '#4D45CC',
} as const;

export const HabitColors = {
  indigo: '#6C63FF',
  teal: '#2DD4BF',
  rose: '#FB7185',
  amber: '#FBBF24',
  emerald: '#34D399',
  sky: '#38BDF8',
  violet: '#A78BFA',
  orange: '#FB923C',
} as const;

export type HabitColorKey = keyof typeof HabitColors;

export const HABIT_COLOR_LIST: Array<{ key: HabitColorKey; hex: string }> = (
  Object.entries(HabitColors) as Array<[HabitColorKey, string]>
).map(([key, hex]) => ({ key, hex }));

// Habit emojis available in the picker (20 common ones)
export const HABIT_EMOJIS = [
  '💪', '🏃', '📚', '✍️', '🧘', '💧', '🍎', '😴',
  '🧹', '💊', '🎯', '🧠', '🎵', '🙏', '☀️', '🌙',
  '💰', '🚴', '🤸', '🧘',
] as const;

// Days of week: 0=Monday … 6=Sunday (ISO weekday - 1)
export const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
export const WEEKDAYS_ONLY = [0, 1, 2, 3, 4];

export const ASYNC_STORAGE_KEYS = {
  WIDGET_CACHE: '@habit_widget_data',
  WIDGET_TILE_MAP: '@widget_tile_map',
} as const;
