import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useAuthStore } from '@/stores/authStore';
import { useHabitStore } from '@/stores/habitStore';
import type { Habit, NewHabitInput } from '@/types/habit';
import HabitForm from '@/components/habits/HabitForm';
import { getHabitColor } from '@/utils/habitUtils';
import { DAY_LABELS, Colors, HabitColors } from '@/constants/theme';

export default function HabitsScreen() {
  const user = useAuthStore((s) => s.user);
  const { habits, addHabit, updateHabit, deleteHabit } = useHabitStore();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>();

  const openForm = useCallback((habit?: Habit) => {
    setEditingHabit(habit);
    bottomSheetRef.current?.expand();
  }, []);

  const closeForm = useCallback(() => {
    bottomSheetRef.current?.close();
  }, []);

  async function handleSave(input: NewHabitInput) {
    if (!user) return;
    if (editingHabit) {
      await updateHabit(user.uid, editingHabit.id, input);
    } else {
      await addHabit(user.uid, input);
    }
    closeForm();
  }

  function confirmDelete(habit: Habit) {
    Alert.alert(
      'Delete habit?',
      `"${habit.name}" and all its history will be removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (user) deleteHabit(user.uid, habit.id);
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Habits</Text>
        <TouchableOpacity
          onPress={() => openForm()}
          style={styles.addBtn}
        >
          <Text style={styles.addBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const color = getHabitColor(item);
          const scheduleLabel =
            item.activeDays.length === 7
              ? 'Every day'
              : item.activeDays.length === 5 && !item.activeDays.includes(5) && !item.activeDays.includes(6)
              ? 'Weekdays'
              : item.activeDays.map((d) => DAY_LABELS[d]).join(', ');

          return (
            <TouchableOpacity
              onPress={() => openForm(item)}
              style={[styles.habitRow, { borderLeftColor: color }]}
            >
              {/* Emoji badge */}
              <View style={[styles.badge, { backgroundColor: color + '22' }]}>
                <Text style={styles.badgeEmoji}>{item.emoji}</Text>
              </View>

              <View style={styles.habitInfo}>
                <Text style={styles.habitName}>{item.name}</Text>
                <Text style={styles.habitSchedule}>{scheduleLabel}</Text>
              </View>

              {/* Delete */}
              <TouchableOpacity
                onPress={() => confirmDelete(item)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteIcon}>🗑</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyTitle}>No habits yet</Text>
            <Text style={styles.emptySub}>Tap "+ New" to create your first habit</Text>
          </View>
        }
      />

      {/* Bottom sheet form */}
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={['75%', '92%']}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: Colors.surface }}
        handleIndicatorStyle={{ backgroundColor: Colors.border }}
      >
        <BottomSheetScrollView>
          <HabitForm
            existing={editingHabit}
            onSave={handleSave}
            onCancel={closeForm}
          />
        </BottomSheetScrollView>
      </BottomSheet>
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
    alignItems: 'center',
    paddingTop: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  addBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  addBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
  },
  list: {
    paddingBottom: 32,
    gap: 10,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    gap: 12,
  },
  badge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeEmoji: { fontSize: 22 },
  habitInfo: { flex: 1, gap: 4 },
  habitName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  habitSchedule: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  deleteBtn: { padding: 4 },
  deleteIcon: { fontSize: 18 },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyEmoji: { fontSize: 52 },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  emptySub: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
