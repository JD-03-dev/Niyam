import React, { useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  AppState,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/stores/authStore';
import { useHabitStore } from '@/stores/habitStore';
import { useCompletionStore } from '@/stores/completionStore';
import HabitCard from '@/components/habits/HabitCard';
import { formatDateKey, todayKey, isDueToday, currentWeekDay, calculateCurrentStreak, lastNDays } from '@/utils/dateUtils';
import { filterDueToday, completionRate } from '@/utils/habitUtils';
import { Colors } from '@/constants/theme';
import type { Habit } from '@/types/habit';

export default function TodayScreen() {
  const user = useAuthStore((s) => s.user);
  const { habits, fetchHabits } = useHabitStore();
  const { todayCompletions, toggleHabit, loadToday, isLoading } = useCompletionStore();

  // Filter habits due today
  const todayHabits = useMemo(
    () => filterDueToday(habits, currentWeekDay()),
    [habits],
  );

  const rate = completionRate(
    todayHabits.map((h) => h.id),
    todayCompletions,
  );

  const doneCount = todayHabits.filter((h) => todayCompletions[h.id]).length;
  const allDone = todayHabits.length > 0 && doneCount === todayHabits.length;

  function handleToggle(habit: Habit) {
    if (!user) return;
    toggleHabit(user.uid, habit, todayHabits);
  }

  async function handleRefresh() {
    if (!user) return;
    await fetchHabits(user.uid);
    await loadToday(user.uid);
  }

  const dateLabel = formatDateKey(todayKey());

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.dateLabel}>{dateLabel}</Text>
          <Text style={styles.title}>
            {allDone ? '🎉 All done!' : 'Today\'s Habits'}
          </Text>
        </View>

        {/* Progress ring */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressPercent}>{rate}%</Text>
          <Text style={styles.progressSub}>
            {doneCount}/{todayHabits.length}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBarBg}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${rate}%` },
          ]}
        />
      </View>

      {allDone && todayHabits.length > 0 && (
        <View style={styles.allDoneBanner}>
          <Text style={styles.allDoneText}>
            🔥 Amazing! You completed all your habits for today!
          </Text>
        </View>
      )}

      {/* Habit list */}
      <FlatList
        data={todayHabits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HabitCard
            habit={item}
            completed={todayCompletions[item.id] ?? false}
            streak={0} // We'll compute proper streaks in stats
            onToggle={() => handleToggle(item)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌟</Text>
            <Text style={styles.emptyTitle}>No habits for today</Text>
            <Text style={styles.emptySubtitle}>
              Go to the Habits tab to add your first habit
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 20,
    marginBottom: 16,
  },
  dateLabel: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  progressContainer: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 12,
    minWidth: 70,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  progressPercent: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: Colors.primary,
  },
  progressSub: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    marginTop: 2,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: Colors.surface2,
    borderRadius: 2,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  allDoneBanner: {
    backgroundColor: Colors.primary + '22',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.primary + '44',
  },
  allDoneText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.primaryLight,
    textAlign: 'center',
  },
  list: {
    paddingBottom: 32,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyEmoji: {
    fontSize: 52,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
