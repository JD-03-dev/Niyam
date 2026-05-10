import AsyncStorage from '@react-native-async-storage/async-storage';
import { ASYNC_STORAGE_KEYS } from '@/constants/theme';
import type { WidgetCacheData, WidgetHabitEntry, WidgetTileMap } from '@/types/habit';

// ─── Widget Data Cache ────────────────────────────────────────────────────────
// This is the bridge between the React Native app and the Android widget's
// headless JS context. The widget task handler ONLY reads from AsyncStorage —
// it cannot access Zustand or Firebase directly.

export async function saveWidgetCache(data: WidgetCacheData): Promise<void> {
  try {
    await AsyncStorage.setItem(
      ASYNC_STORAGE_KEYS.WIDGET_CACHE,
      JSON.stringify(data),
    );
  } catch (e) {
    console.warn('[widgetCache] Failed to save:', e);
  }
}

export async function loadWidgetCache(): Promise<WidgetCacheData | null> {
  try {
    const raw = await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.WIDGET_CACHE);
    if (!raw) return null;
    return JSON.parse(raw) as WidgetCacheData;
  } catch (e) {
    console.warn('[widgetCache] Failed to load:', e);
    return null;
  }
}

// ─── Widget Tile Map (widgetId → habitId) ────────────────────────────────────

export async function loadTileMap(): Promise<WidgetTileMap> {
  try {
    const raw = await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.WIDGET_TILE_MAP);
    if (!raw) return {};
    return JSON.parse(raw) as WidgetTileMap;
  } catch {
    return {};
  }
}

export async function setTileMapping(widgetId: string, habitId: string): Promise<void> {
  const map = await loadTileMap();
  map[widgetId] = habitId;
  await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.WIDGET_TILE_MAP, JSON.stringify(map));
}

export async function removeTileMapping(widgetId: string): Promise<void> {
  const map = await loadTileMap();
  delete map[widgetId];
  await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.WIDGET_TILE_MAP, JSON.stringify(map));
}

export async function getTileHabitId(widgetId: string): Promise<string | null> {
  const map = await loadTileMap();
  return map[widgetId] ?? null;
}

// ─── Build cache from current state ──────────────────────────────────────────

export function buildWidgetCache(
  todayKey: string,
  habits: Array<{ id: string; name: string; emoji: string; color: string }>,
  completions: Record<string, boolean>,
): WidgetCacheData {
  return {
    date: todayKey,
    habits: habits.map((h) => ({
      id: h.id,
      name: h.name,
      emoji: h.emoji,
      color: h.color,
      completed: completions[h.id] ?? false,
    })),
  };
}
