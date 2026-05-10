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
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/services/firebase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e: any) {
      const msg =
        e.code === 'auth/invalid-credential'
          ? 'Invalid email or password.'
          : e.message ?? 'Sign in failed.';
      Alert.alert('Sign in failed', msg);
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
        {/* Accent glow */}
        <View
          style={{
            position: 'absolute',
            top: -100,
            left: '50%',
            width: 300,
            height: 300,
            borderRadius: 150,
            backgroundColor: '#6C63FF',
            opacity: 0.08,
            transform: [{ translateX: -150 }],
          }}
        />

        {/* Header */}
        <View style={{ marginBottom: 40 }}>
          <Text style={{ fontSize: 40, marginBottom: 8 }}>✅</Text>
          <Text style={{ fontSize: 32, fontFamily: 'Inter_700Bold', color: '#FFFFFF', marginBottom: 8 }}>
            Welcome back
          </Text>
          <Text style={{ fontSize: 16, fontFamily: 'Inter_400Regular', color: '#9999B3' }}>
            Sign in to sync your habits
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
              placeholder="Your password"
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
            onPress={handleLogin}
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
                Sign In
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Register link */}
        <TouchableOpacity
          onPress={() => router.replace('/(auth)/register')}
          style={{ marginTop: 24, alignItems: 'center' }}
        >
          <Text style={{ fontSize: 15, fontFamily: 'Inter_400Regular', color: '#9999B3' }}>
            Don't have an account?{' '}
            <Text style={{ color: '#6C63FF', fontFamily: 'Inter_600SemiBold' }}>Create one</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
