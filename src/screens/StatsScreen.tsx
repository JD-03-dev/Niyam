import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/stores/authStore';
import { useHabitStore } from '@/stores/habitStore';
import { fetchCompletionsRange } from '@/services/completionService';
import {
  lastNDays,
  calculateCurrentStreak,
  calculateLongestStreak,
  isDueOnDate,
  parseKey,
} from '@/utils/dateUtils';
import { getHabitColor } from '@/utils/habitUtils';
import { Colors } from '@/constants/theme';

export default function StatsScreen() {
  const user = useAuthStore((s) => s.user);
  const { habits } = useHabitStore();
  const [completions, setCompletions] = useState<Record<string, Record<string, boolean>>>({});
  const [loading, setLoading] = useState(true);

  const days90 = useMemo(() => lastNDays(90), []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchCompletionsRange(user.uid, days90)
      .then(setCompletions)
      .finally(() => setLoading(false));
  }, [user, habits.length]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Statistics</Text>
        <Text style={styles.subtitle}>Last 90 days</Text>

        {habits.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={styles.emptyText}>No habits to show stats for yet</Text>
          </View>
        )}

        {habits.map((habit) => {
          const color = getHabitColor(habit);

          // Build completed dates array
          const completedDates = days90.filter(
            (key) => completions[key]?.[habit.id] === true,
          );

          const streak = calculateCurrentStreak(completedDates, habit.activeDays);
          const longest = calculateLongestStreak(completedDates, habit.activeDays);

          // Heatmap: last 28 days
          const last28 = days90.slice(-28);

          // Completion rate (scheduled days only)
          const scheduledDays = days90.filter((key) =>
            isDueOnDate(habit.activeDays, parseKey(key)),
          );
          const completedScheduled = scheduledDays.filter(
            (key) => completions[key]?.[habit.id],
          ).length;
          const rate =
            scheduledDays.length > 0
              ? Math.round((completedScheduled / scheduledDays.length) * 100)
              : 0;

          return (
            <View key={habit.id} style={styles.habitSection}>
              {/* Habit header */}
              <View style={styles.habitHeader}>
                <View style={[styles.badge, { backgroundColor: color + '22' }]}>
                  <Text style={styles.badgeEmoji}>{habit.emoji}</Text>
                </View>
                <Text style={styles.habitName}>{habit.name}</Text>
              </View>

              {/* Stats row */}
              <View style={styles.statsRow}>
                <View style={[styles.statCard, { borderColor: color + '44' }]}>
                  <Text style={[styles.statValue, { color }]}>{streak}</Text>
                  <Text style={styles.statLabel}>Current streak</Text>
                </View>
                <View style={[styles.statCard, { borderColor: color + '44' }]}>
                  <Text style={[styles.statValue, { color }]}>{longest}</Text>
                  <Text style={styles.statLabel}>Longest streak</Text>
                </View>
                <View style={[styles.statCard, { borderColor: color + '44' }]}>
                  <Text style={[styles.statValue, { color }]}>{rate}%</Text>
                  <Text style={styles.statLabel}>Completion</Text>
                </View>
              </View>

              {/* Heatmap: 4 weeks × 7 days */}
              <Text style={styles.heatmapLabel}>Last 28 days</Text>
              <View style={styles.heatmap}>
                {last28.map((key) => {
                  const isDue = isDueOnDate(habit.activeDays, parseKey(key));
                  const done = completions[key]?.[habit.id];
                  let bg: string = Colors.surface2;
                  if (!isDue) bg = 'transparent';
                  else if (done) bg = color;
                  else bg = color + '25';

                  return (
                    <View
                      key={key}
                      style={[
                        styles.heatCell,
                        { backgroundColor: bg, opacity: !isDue ? 0.2 : 1 },
                      ]}
                    />
                  );
                })}
              </View>
            </View>
          );
        })}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    paddingTop: 20,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    marginBottom: 24,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyEmoji: { fontSize: 48 },
  emptyText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  habitSection: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  habitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeEmoji: { fontSize: 20 },
  habitName: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface2,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  heatmapLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  heatmap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  heatCell: {
    width: '12.5%',
    aspectRatio: 1,
    borderRadius: 5,
    maxWidth: 32,
  },
});
