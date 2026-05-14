import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../constants/Colors';
import { createProject } from '../lib/api';
import { useAuth } from '../lib/auth';

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: '未上架', desc: '仅自己可见，未准备好公开' },
  { value: 'BETA', label: '内测中', desc: '有内测链接，接受早期用户' },
  { value: 'PUBLISHED', label: '已上架', desc: '公开发布，欢迎所有人体验' },
];

const COMMON_TAGS = ['游戏', 'AI', '工具', '效率', '创意', '音乐', '多人', '开发者', '实验性', '像素风'];

export default function CreateScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [webUrl, setWebUrl] = useState('');
  const [betaUrl, setBetaUrl] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.loginPrompt}>
          <Text style={styles.loginEmoji}>🔒</Text>
          <Text style={styles.loginTitle}>登录后才能发布作品</Text>
          <TouchableOpacity style={styles.loginBtn} onPress={() => router.replace('/auth/login')}>
            <Text style={styles.loginBtnText}>去登录</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (!title.trim()) { setError('请填写作品名称'); return; }
    if (!description.trim()) { setError('请填写作品介绍'); return; }
    setError('');
    setLoading(true);
    try {
      await createProject({
        title: title.trim(),
        description: description.trim(),
        status: status as any,
        tags: selectedTags,
        webUrl: webUrl.trim() || undefined,
        betaUrl: betaUrl.trim() || undefined,
        downloadUrl: downloadUrl.trim() || undefined,
      });
      router.replace('/(tabs)/dashboard');
    } catch {
      setError('发布失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.cancel}>取消</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>发布作品</Text>
          <View style={styles.stepIndicator}>
            <Text style={styles.stepText}>{step}/2</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {step === 1 ? (
            <>
              <Text style={styles.sectionTitle}>基本信息</Text>

              <Text style={styles.label}>作品名称 *</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="给你的作品起个好名字"
                placeholderTextColor={Colors.textMuted}
                maxLength={50}
              />

              <Text style={styles.label}>作品介绍 *</Text>
              <TextInput
                style={[styles.input, styles.textarea]}
                value={description}
                onChangeText={setDescription}
                placeholder="介绍你的作品，它解决了什么问题，有什么有趣的地方..."
                placeholderTextColor={Colors.textMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
              />

              <Text style={styles.label}>作品状态</Text>
              {STATUS_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.statusOption, status === opt.value && styles.statusOptionActive]}
                  onPress={() => setStatus(opt.value)}
                >
                  <View style={styles.statusOptionLeft}>
                    <View style={[styles.radio, status === opt.value && styles.radioActive]}>
                      {status === opt.value && <View style={styles.radioDot} />}
                    </View>
                    <View>
                      <Text style={[styles.statusLabel, status === opt.value && { color: Colors.primary }]}>
                        {opt.label}
                      </Text>
                      <Text style={styles.statusDesc}>{opt.desc}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}

              <Text style={styles.label}>标签（最多选 5 个）</Text>
              <View style={styles.tagGrid}>
                {COMMON_TAGS.map((tag, i) => {
                  const isSelected = selectedTags.includes(tag);
                  const color = Colors.tagColors[i % Colors.tagColors.length];
                  return (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.tagOption, isSelected && { backgroundColor: color + '20', borderColor: color }]}
                      onPress={() => (isSelected || selectedTags.length < 5) && toggleTag(tag)}
                    >
                      <Text style={[styles.tagOptionText, isSelected && { color }]}>{tag}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(2)}>
                <Text style={styles.nextBtnText}>下一步：添加体验入口 →</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>体验入口</Text>
              <Text style={styles.sectionSub}>添加让用户体验你作品的链接，至少填一个</Text>

              <Text style={styles.label}>🌐 在线体验链接</Text>
              <TextInput
                style={styles.input}
                value={webUrl}
                onChangeText={setWebUrl}
                placeholder="https://your-app.vercel.app"
                placeholderTextColor={Colors.textMuted}
                keyboardType="url"
                autoCapitalize="none"
              />

              <Text style={styles.label}>🧪 内测链接（TestFlight / Google Play Beta 等）</Text>
              <TextInput
                style={styles.input}
                value={betaUrl}
                onChangeText={setBetaUrl}
                placeholder="https://testflight.apple.com/join/..."
                placeholderTextColor={Colors.textMuted}
                keyboardType="url"
                autoCapitalize="none"
              />

              <Text style={styles.label}>⬇️ APK / 安装包下载链接</Text>
              <TextInput
                style={styles.input}
                value={downloadUrl}
                onChangeText={setDownloadUrl}
                placeholder="https://cdn.example.com/app.apk"
                placeholderTextColor={Colors.textMuted}
                keyboardType="url"
                autoCapitalize="none"
              />

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.backBtn} onPress={() => setStep(1)}>
                  <Text style={styles.backBtnText}>← 上一步</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                  onPress={handleSubmit}
                  disabled={loading}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={styles.submitBtnText}>🚀 发布作品</Text>
                  }
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loginPrompt: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  loginEmoji: { fontSize: 64, marginBottom: 16 },
  loginTitle: { color: Colors.text, fontSize: 18, fontWeight: '700', marginBottom: 20 },
  loginBtn: { backgroundColor: Colors.primary, paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12 },
  loginBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  cancel: { color: Colors.primary, fontSize: 16 },
  headerTitle: { color: Colors.text, fontSize: 17, fontWeight: '700' },
  stepIndicator: {
    backgroundColor: Colors.surface, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4,
  },
  stepText: { color: Colors.textMuted, fontSize: 13 },
  scroll: { padding: 16, paddingBottom: 40 },
  sectionTitle: { color: Colors.text, fontSize: 20, fontWeight: '800', marginBottom: 4 },
  sectionSub: { color: Colors.textMuted, fontSize: 13, marginBottom: 20 },
  label: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: Colors.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
    color: Colors.text, fontSize: 15, borderWidth: 1, borderColor: Colors.border,
  },
  textarea: { minHeight: 100 },
  statusOption: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: Colors.border, marginBottom: 8,
  },
  statusOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
  statusOptionLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  radio: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center', marginTop: 1,
  },
  radioActive: { borderColor: Colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  statusLabel: { color: Colors.text, fontSize: 15, fontWeight: '600', marginBottom: 2 },
  statusDesc: { color: Colors.textMuted, fontSize: 12 },
  tagGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  tagOption: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  tagOptionText: { color: Colors.textSecondary, fontSize: 13, fontWeight: '500' },
  nextBtn: {
    backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 24,
  },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  error: { color: Colors.error, fontSize: 13, textAlign: 'center', marginVertical: 8 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  backBtn: {
    flex: 1, paddingVertical: 15, borderRadius: 14, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  backBtnText: { color: Colors.textSecondary, fontSize: 15, fontWeight: '600' },
  submitBtn: {
    flex: 2, backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
