import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/services/firebase';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!email.trim() || !password || !confirm) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      // onAuthStateChanged in root layout will handle navigation
    } catch (e: any) {
      Alert.alert('Registration failed', e.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: '#0F0F14' }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={{ marginBottom: 40 }}>
          <Text style={{ fontSize: 32, fontFamily: 'Inter_700Bold', color: '#FFFFFF', marginBottom: 8 }}>
            Create account
          </Text>
          <Text style={{ fontSize: 16, fontFamily: 'Inter_400Regular', color: '#9999B3' }}>
            Start building better habits today
          </Text>
        </View>

        {/* Card */}
        <View
          style={{
            backgroundColor: '#1A1A24',
            borderRadius: 24,
            padding: 24,
            borderWidth: 1,
            borderColor: '#2E2E3E',
            gap: 16,
          }}
        >
          <View>
            <Text style={{ fontSize: 12, fontFamily: 'Inter_500Medium', color: '#9999B3', marginBottom: 8, letterSpacing: 0.5 }}>
              EMAIL
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#5A5A7A"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={{
                backgroundColor: '#252533',
                borderRadius: 12,
                padding: 16,
                fontSize: 16,
                fontFamily: 'Inter_400Regular',
                color: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#2E2E3E',
              }}
            />
          </View>

          <View>
            <Text style={{ fontSize: 12, fontFamily: 'Inter_500Medium', color: '#9999B3', marginBottom: 8, letterSpacing: 0.5 }}>
              PASSWORD
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Min 6 characters"
              placeholderTextColor="#5A5A7A"
              secureTextEntry
              style={{
                backgroundColor: '#252533',
                borderRadius: 12,
                padding: 16,
                fontSize: 16,
                fontFamily: 'Inter_400Regular',
                color: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#2E2E3E',
              }}
            />
          </View>

          <View>
            <Text style={{ fontSize: 12, fontFamily: 'Inter_500Medium', color: '#9999B3', marginBottom: 8, letterSpacing: 0.5 }}>
              CONFIRM PASSWORD
            </Text>
            <TextInput
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Re-enter password"
              placeholderTextColor="#5A5A7A"
              secureTextEntry
              style={{
                backgroundColor: '#252533',
                borderRadius: 12,
                padding: 16,
                fontSize: 16,
                fontFamily: 'Inter_400Regular',
                color: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#2E2E3E',
              }}
            />
          </View>

          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            style={{
              backgroundColor: '#6C63FF',
              borderRadius: 14,
              padding: 18,
              alignItems: 'center',
              marginTop: 8,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={{ fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' }}>
                Create Account
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Sign in link */}
        <TouchableOpacity
          onPress={() => router.replace('/(auth)/login')}
          style={{ marginTop: 24, alignItems: 'center' }}
        >
          <Text style={{ fontSize: 15, fontFamily: 'Inter_400Regular', color: '#9999B3' }}>
            Already have an account?{' '}
            <Text style={{ color: '#6C63FF', fontFamily: 'Inter_600SemiBold' }}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
