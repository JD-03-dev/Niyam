import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useHabitStore } from '@/stores/habitStore';
import { setTileMapping } from '@/services/widgetCache';
import { getHabitColor } from '@/utils/habitUtils';
import { Colors } from '@/constants/theme';

/**
 * Widget Configuration Screen — shown when a HabitTileWidget is added to home screen.
 * Android calls the app with the widgetId as a query param.
 * User picks which habit this tile represents, then we save the mapping.
 */
export default function WidgetConfigScreen() {
  const params = useLocalSearchParams<{ widgetId?: string }>();
  const widgetId = params.widgetId ?? '';
  const { habits } = useHabitStore();

  async function handleSelectHabit(habitId: string) {
    if (!widgetId) {
      Alert.alert('Error', 'No widget ID found. Please try removing and re-adding the widget.');
      return;
    }
    await setTileMapping(widgetId, habitId);
    // Close the config screen — Android handles the rest
    router.back();
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose a habit</Text>
        <Text style={styles.subtitle}>
          Select which habit this tile widget will track
        </Text>
      </View>

      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const color = getHabitColor(item);
          return (
            <TouchableOpacity
              onPress={() => handleSelectHabit(item.id)}
              style={[styles.habitRow, { borderLeftColor: color }]}
            >
              <View style={[styles.badge, { backgroundColor: color + '22' }]}>
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>
              <Text style={styles.habitName}>{item.name}</Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No habits yet. Create habits in the app first.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  list: {
    padding: 16,
    gap: 10,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface2,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    gap: 12,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: { fontSize: 22 },
  habitName: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  arrow: {
    fontSize: 22,
    color: Colors.textMuted,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
