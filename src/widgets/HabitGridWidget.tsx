import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import type { WidgetHabitEntry } from '@/types/habit';

interface HabitGridWidgetProps {
  habits: WidgetHabitEntry[];
  /** Which page of habits to show (0-indexed, 8 per page) */
  page?: number;
}

/**
 * 4×3 multi-habit grid widget showing up to 8 habits.
 * Rendered in a headless JS context — uses RemoteViews primitives only.
 */
export function HabitGridWidget({ habits, page = 0 }: HabitGridWidgetProps) {
  // Show 8 habits per page
  const pageHabits = habits.slice(page * 8, page * 8 + 8);

  // Pad to 8 cells so the grid stays consistent
  const cells: (WidgetHabitEntry | null)[] = [
    ...pageHabits,
    ...Array(Math.max(0, 8 - pageHabits.length)).fill(null),
  ];

  // 4 columns × 2 rows
  const rows: Array<Array<WidgetHabitEntry | null>> = [
    cells.slice(0, 4),
    cells.slice(4, 8),
  ];

  if (habits.length === 0) {
    return (
      <FlexWidget
        style={{
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#1A1A24',
          borderRadius: 20,
          padding: 12,
        }}
      >
        <TextWidget
          text="No habits due today"
          style={{ fontSize: 13, color: '#9999B3', fontFamily: 'Inter_400Regular' }}
        />
      </FlexWidget>
    );
  }

  return (
    <FlexWidget
      style={{
        flex: 1,
        flexDirection: 'column',
        backgroundColor: '#0F0F14',
        borderRadius: 20,
        padding: 8,
      }}
      clickAction="OPEN_APP"
    >
      {rows.map((row, rowIdx) => (
        <FlexWidget
          key={`row-${rowIdx}`}
          style={{ flexDirection: 'row' }}
        >
          {row.map((habit, colIdx) => (
            <HabitCell
              key={habit ? habit.id : `empty-${rowIdx}-${colIdx}`}
              habit={habit}
            />
          ))}
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}

function HabitCell({ habit }: { habit: WidgetHabitEntry | null }) {
  if (!habit) {
    return (
      <FlexWidget
        style={{
          flex: 1,
          height: 80,
          borderRadius: 14,
          backgroundColor: '#00000000',
        }}
      />
    );
  }

  const isComplete = habit.completed;

  return (
    <FlexWidget
      style={{
        flex: 1,
        height: 80,
        borderRadius: 14,
        backgroundColor: isComplete ? (habit.color as any) : '#1A1A24',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 6,
        borderWidth: isComplete ? 0 : 1.5,
        borderColor: '#2E2E3E',
      }}
      clickAction="OPEN_APP"
      clickActionData={{ habitId: habit.id }}
    >
      {/* Check circle */}
      <FlexWidget
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: isComplete ? '#33FFFFFF' : '#00000000',
          borderWidth: isComplete ? 0 : 2,
          borderColor: habit.color as any,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 4,
        }}
      >
        <TextWidget
          text={isComplete ? '✓' : habit.emoji}
          style={{
            fontSize: isComplete ? 16 : 14,
            color: isComplete ? '#FFFFFF' : (habit.color as any),
          }}
        />
      </FlexWidget>

      {/* Name */}
      <TextWidget
        text={habit.name.length > 8 ? habit.name.slice(0, 7) + '…' : habit.name}
        style={{
          fontSize: 10,
          color: isComplete ? '#FFFFFF' : '#9999B3',
          fontFamily: 'Inter_400Regular',
          textAlign: 'center',
        }}
      />
    </FlexWidget>
  );
}
