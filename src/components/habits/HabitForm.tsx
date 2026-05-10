import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import type { Habit, NewHabitInput } from '@/types/habit';
import { HABIT_EMOJIS, HABIT_COLOR_LIST, HabitColorKey, DAY_LABELS, ALL_DAYS, Colors } from '@/constants/theme';
import { HabitColors } from '@/constants/theme';

interface HabitFormProps {
  existing?: Habit;
  onSave: (input: NewHabitInput) => void;
  onCancel: () => void;
}

export default function HabitForm({ existing, onSave, onCancel }: HabitFormProps) {
  const [name, setName] = useState(existing?.name ?? '');
  const [emoji, setEmoji] = useState(existing?.emoji ?? '💪');
  const [color, setColor] = useState<HabitColorKey>(existing?.color ?? 'indigo');
  const [activeDays, setActiveDays] = useState<number[]>(existing?.activeDays ?? ALL_DAYS);

  function toggleDay(day: number) {
    setActiveDays((prev) => {
      if (prev.includes(day)) {
        if (prev.length === 1) return prev; // keep at least 1 day
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort();
    });
  }

  function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Name required', 'Please give your habit a name.');
      return;
    }
    onSave({ name: trimmed, emoji, color, activeDays });
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{existing ? 'Edit Habit' : 'New Habit'}</Text>
        <TouchableOpacity onPress={onCancel}>
          <Text style={styles.cancelBtn}>Cancel</Text>
        </TouchableOpacity>
      </View>

      {/* Name */}
      <Text style={styles.label}>HABIT NAME</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="e.g. Read for 20 minutes"
        placeholderTextColor={Colors.textDim}
        style={styles.input}
        maxLength={40}
        autoFocus={!existing}
      />

      {/* Emoji picker */}
      <Text style={styles.label}>ICON</Text>
      <View style={styles.emojiGrid}>
        {HABIT_EMOJIS.map((e) => (
          <TouchableOpacity
            key={e}
            onPress={() => setEmoji(e)}
            style={[
              styles.emojiCell,
              emoji === e && { backgroundColor: HabitColors[color] + '33', borderColor: HabitColors[color] },
            ]}
          >
            <Text style={styles.emojiText}>{e}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Color picker */}
      <Text style={styles.label}>COLOR</Text>
      <View style={styles.colorRow}>
        {HABIT_COLOR_LIST.map(({ key, hex }) => (
          <TouchableOpacity
            key={key}
            onPress={() => setColor(key)}
            style={[
              styles.colorDot,
              { backgroundColor: hex },
              color === key && styles.colorDotSelected,
            ]}
          >
            {color === key && <Text style={styles.colorCheck}>✓</Text>}
          </TouchableOpacity>
        ))}
      </View>

      {/* Days */}
      <Text style={styles.label}>SCHEDULE</Text>
      <View style={styles.daysRow}>
        {DAY_LABELS.map((label, idx) => {
          const active = activeDays.includes(idx);
          return (
            <TouchableOpacity
              key={label}
              onPress={() => toggleDay(idx)}
              style={[
                styles.dayBtn,
                active && { backgroundColor: HabitColors[color], borderColor: HabitColors[color] },
              ]}
            >
              <Text
                style={[
                  styles.dayLabel,
                  { color: active ? '#FFFFFF' : Colors.textMuted },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Save */}
      <TouchableOpacity
        onPress={handleSave}
        style={[styles.saveBtn, { backgroundColor: HabitColors[color] }]}
      >
        <Text style={styles.saveBtnText}>{existing ? 'Save Changes' : 'Add Habit'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 16,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  cancelBtn: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
  },
  label: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textMuted,
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 20,
  },
  input: {
    backgroundColor: Colors.surface2,
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emojiCell: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.surface2,
    borderWidth: 1.5,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiText: {
    fontSize: 22,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  colorCheck: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  daysRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dayBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.surface2,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  saveBtn: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 48,
  },
  saveBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
  },
});
