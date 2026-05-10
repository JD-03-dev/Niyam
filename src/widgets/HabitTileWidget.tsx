import React from 'react';
import { FlexWidget, TextWidget, ImageWidget } from 'react-native-android-widget';
import type { WidgetHabitEntry } from '@/types/habit';

interface HabitTileWidgetProps {
  habit: WidgetHabitEntry | null;
}

/**
 * Single-habit home screen tile widget.
 * Rendered in a headless JS context — no React Native Views, only RemoteViews primitives.
 * Size: 1×2 cells (~110dp × 220dp)
 */
export function HabitTileWidget({ habit }: HabitTileWidgetProps) {
  if (!habit) {
    return (
      <FlexWidget
        style={{
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: 20,
          backgroundColor: '#1A1A24',
        }}
      >
        <TextWidget
          text="No habit"
          style={{ fontSize: 12, color: '#9999B3', fontFamily: 'Inter_400Regular' }}
        />
      </FlexWidget>
    );
  }

  const bgColor = habit.completed ? (habit.color as any) : '#1A1A24';
  const checkColor = habit.completed ? '#FFFFFF' : (habit.color as any);
  const borderColor = habit.completed ? (habit.color as any) : '#2E2E3E';

  return (
    <FlexWidget
      style={{
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: bgColor,
        padding: 10,
      }}
      clickAction="OPEN_APP"
      clickActionData={{ habitId: habit.id }}
    >
      {/* Circular check indicator */}
      <FlexWidget
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: habit.completed ? '#40FFFFFF' : '#00000000',
          borderWidth: 2.5,
          borderColor: borderColor,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        {habit.completed && (
          <TextWidget
            text="✓"
            style={{ fontSize: 22, color: '#FFFFFF', fontFamily: 'Inter_700Bold' }}
          />
        )}
        {!habit.completed && (
          <TextWidget
            text={habit.emoji}
            style={{ fontSize: 22 }}
          />
        )}
      </FlexWidget>

      {/* Habit name */}
      <TextWidget
        text={habit.name.length > 12 ? habit.name.slice(0, 11) + '…' : habit.name}
        style={{
          fontSize: 11,
          color: habit.completed ? '#FFFFFF' : '#9999B3',
          fontFamily: 'Inter_500Medium',
          textAlign: 'center',
        }}
      />
    </FlexWidget>
  );
}
