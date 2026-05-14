import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../lib/auth';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError('请填写邮箱和密码');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.back();
    } catch (e: any) {
      setError(e?.response?.data?.error || '登录失败，请检查邮箱和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* 关闭按钮 */}
          <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          {/* Logo */}
          <View style={styles.logoSection}>
            <Text style={styles.logoEmoji}>🚀</Text>
            <Text style={styles.logoTitle}>Vibe Showcase</Text>
            <Text style={styles.logoSub}>vibe coding 作品分发社区</Text>
          </View>

          {/* Tab */}
          <View style={styles.modeTabs}>
            <TouchableOpacity
              style={[styles.modeTab, mode === 'signin' && styles.modeTabActive]}
              onPress={() => setMode('signin')}
            >
              <Text style={[styles.modeTabText, mode === 'signin' && styles.modeTabTextActive]}>登录</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeTab, mode === 'signup' && styles.modeTabActive]}
              onPress={() => setMode('signup')}
            >
              <Text style={[styles.modeTabText, mode === 'signup' && styles.modeTabTextActive]}>注册</Text>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {mode === 'signup' && (
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="昵称"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
              />
            )}
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="邮箱"
              placeholderTextColor={Colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="密码"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.submitBtnText}>{mode === 'signin' ? '登录' : '注册'}</Text>
              }
            </TouchableOpacity>
          </View>

          {/* 分割线 */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>或</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* 第三方登录 */}
          <TouchableOpacity style={styles.oauthBtn}>
            <Text style={styles.oauthEmoji}>🐙</Text>
            <Text style={styles.oauthText}>GitHub 登录</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.oauthBtn, { borderColor: '#07C160' }]}>
            <Text style={styles.oauthEmoji}>💬</Text>
            <Text style={[styles.oauthText, { color: '#07C160' }]}>微信登录</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 24, paddingTop: 16 },
  closeBtn: { alignSelf: 'flex-end', padding: 8 },
  closeText: { color: Colors.textMuted, fontSize: 18 },
  logoSection: { alignItems: 'center', marginVertical: 28 },
  logoEmoji: { fontSize: 56, marginBottom: 12 },
  logoTitle: { color: Colors.text, fontSize: 26, fontWeight: '800' },
  logoSub: { color: Colors.textMuted, fontSize: 14, marginTop: 4 },
  modeTabs: {
    flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 12,
    padding: 4, marginBottom: 24,
  },
  modeTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  modeTabActive: { backgroundColor: Colors.primary },
  modeTabText: { color: Colors.textMuted, fontSize: 15, fontWeight: '600' },
  modeTabTextActive: { color: '#fff' },
  form: { gap: 12, marginBottom: 24 },
  input: {
    backgroundColor: Colors.surface, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    color: Colors.text, fontSize: 15, borderWidth: 1, borderColor: Colors.border,
  },
  error: { color: Colors.error, fontSize: 13, textAlign: 'center' },
  submitBtn: {
    backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 15,
    alignItems: 'center', marginTop: 4,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { color: Colors.textMuted, fontSize: 13 },
  oauthBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    borderWidth: 1, borderColor: Colors.border, borderRadius: 12,
    paddingVertical: 13, marginBottom: 10,
  },
  oauthEmoji: { fontSize: 20 },
  oauthText: { color: Colors.text, fontSize: 15, fontWeight: '600' },
});
