import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signOut } from 'firebase/auth';
import { auth } from '@/services/firebase';
import { useAuthStore } from '@/stores/authStore';
import { useHabitStore } from '@/stores/habitStore';
import { Colors } from '@/constants/theme';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const { habits } = useHabitStore();

  const initials = (user?.email ?? 'U')
    .split('@')[0]
    .slice(0, 2)
    .toUpperCase();

  async function handleSignOut() {
    Alert.alert('Sign out?', 'Your habits are safely synced to Firebase.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => signOut(auth),
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Profile</Text>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.habitCount}>{habits.length} habit{habits.length !== 1 ? 's' : ''} tracked</Text>
        </View>

        {/* Widget instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📱 Home Screen Widgets</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Habit Tile</Text> — Individual habit widget.{'\n'}
              Long-press home screen → Widgets → "Habit Tile" → Select which habit.
            </Text>
          </View>
          <View style={[styles.infoCard, { marginTop: 8 }]}>
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Habit Grid</Text> — Shows all today's habits in a 4×2 grid.{'\n'}
              Long-press home screen → Widgets → "Habit Grid".
            </Text>
          </View>
        </View>

        {/* Sign out */}
        <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        {/* App info */}
        <Text style={styles.appVersion}>Habit Tracker v1.0.0</Text>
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
    marginBottom: 28,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 36,
    gap: 10,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  email: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  habitCount: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    lineHeight: 22,
  },
  bold: {
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  signOutBtn: {
    backgroundColor: '#FF4444' + '22',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF4444' + '44',
    marginBottom: 20,
  },
  signOutText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#FF6666',
  },
  appVersion: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textDim,
    marginBottom: 40,
  },
});
