import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadWidgetCache, loadTileMap, removeTileMapping } from '@/services/widgetCache';
import { HabitTileWidget } from './HabitTileWidget';
import { HabitGridWidget } from './HabitGridWidget';
import { todayKey } from '@/utils/dateUtils';

/**
 * Widget Task Handler — runs in a HEADLESS JS context, completely separate
 * from the main React Native app. Cannot access Zustand stores or Firebase.
 * Only reads from AsyncStorage via widgetCache helpers.
 *
 * Registered in index.ts via registerWidgetTaskHandler().
 */
export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetAction, widgetInfo } = props;
  const { widgetName, widgetId } = widgetInfo;

  // Clean up tile mapping when a tile widget is removed from home screen
  if (widgetAction === 'WIDGET_DELETED') {
    if (widgetName === 'HabitTileWidget') {
      await removeTileMapping(String(widgetId));
    }
    return;
  }

  // Handle all draw actions
  if (
    widgetAction === 'WIDGET_ADDED' ||
    widgetAction === 'WIDGET_UPDATE' ||
    widgetAction === 'WIDGET_RESIZED' ||
    widgetAction === 'WIDGET_CLICK'
  ) {
    // Load cached data from AsyncStorage (the only accessible data store)
    const cache = await loadWidgetCache();

    // If cache is stale (different day) or empty, show a loading/empty state
    const isStale = cache && cache.date !== todayKey();
    const habits = isStale ? [] : (cache?.habits ?? []);

    if (widgetName === 'HabitTileWidget') {
      // Individual tile: find the habit assigned to this specific widget instance
      const tileMap = await loadTileMap();
      const habitId = tileMap[widgetId];
      const habit = habits.find((h) => h.id === habitId) ?? null;

      props.renderWidget(<HabitTileWidget habit={habit} />);
    } else if (widgetName === 'HabitGridWidget') {
      // Grid: determine which page based on widget instance order
      // For now always page 0 (first 8 habits). Users can add multiple grid widgets.
      props.renderWidget(<HabitGridWidget habits={habits} page={0} />);
    }
  }
}
