import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  interpolateColor,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import type { Habit } from '@/types/habit';
import { getHabitColor, getHabitColorMuted } from '@/utils/habitUtils';
import { Colors } from '@/constants/theme';

interface HabitCardProps {
  habit: Habit;
  completed: boolean;
  streak: number;
  onToggle: () => void;
}

export default function HabitCard({ habit, completed, streak, onToggle }: HabitCardProps) {
  const habitColor = getHabitColor(habit);
  const scale = useSharedValue(1);
  const checkScale = useSharedValue(completed ? 1 : 0);
  const progress = useSharedValue(completed ? 1 : 0);

  React.useEffect(() => {
    progress.value = withSpring(completed ? 1 : 0, { damping: 15, stiffness: 200 });
    checkScale.value = completed
      ? withSequence(withSpring(1.3, { damping: 8 }), withSpring(1, { damping: 12 }))
      : withSpring(0, { damping: 15 });
  }, [completed]);

  const handlePress = useCallback(() => {
    scale.value = withSequence(
      withSpring(0.94, { damping: 8, stiffness: 300 }),
      withSpring(1, { damping: 10 }),
    );
    Haptics.impactAsync(
      completed ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
    );
    onToggle();
  }, [completed, onToggle]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: completed ? 1 : 0,
  }));

  const circleStyle = useAnimatedStyle(() => ({
    backgroundColor: completed ? habitColor : 'transparent',
    borderColor: habitColor,
  }));

  return (
    <Animated.View style={[cardStyle]}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.85}
        style={[
          styles.card,
          {
            backgroundColor: completed ? habitColor + '22' : Colors.surface,
            borderColor: completed ? habitColor + '55' : Colors.border,
          },
        ]}
      >
        {/* Left accent bar */}
        {completed && (
          <View style={[styles.accentBar, { backgroundColor: habitColor }]} />
        )}

        {/* Emoji */}
        <View
          style={[
            styles.emojiContainer,
            { backgroundColor: habitColor + '22' },
          ]}
        >
          <Text style={styles.emoji}>{habit.emoji}</Text>
        </View>

        {/* Name + streak */}
        <View style={styles.info}>
          <Text
            style={[
              styles.name,
              { color: completed ? Colors.text : Colors.text },
            ]}
            numberOfLines={1}
          >
            {habit.name}
          </Text>
          {streak > 0 && (
            <View style={styles.streakRow}>
              <Text style={styles.streakIcon}>🔥</Text>
              <Text style={[styles.streakText, { color: habitColor }]}>
                {streak} day streak
              </Text>
            </View>
          )}
        </View>

        {/* Circular checkbox */}
        <Animated.View style={[styles.circle, circleStyle]}>
          <Animated.Text style={[styles.checkmark, checkStyle]}>✓</Animated.Text>
          {!completed && (
            <View style={styles.xMark}>
              <Text style={[styles.xText, { color: habitColor }]}>×</Text>
            </View>
          )}
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 10,
    overflow: 'hidden',
    gap: 12,
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  emojiContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakIcon: {
    fontSize: 12,
  },
  streakText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    fontSize: 20,
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
    position: 'absolute',
  },
  xMark: {
    position: 'absolute',
  },
  xText: {
    fontSize: 24,
    fontFamily: 'Inter_400Regular',
  },
});
