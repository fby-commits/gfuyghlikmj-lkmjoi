import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Image, Linking, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { fetchProject, fetchFeedbacks, postFeedback, type Project, type Feedback } from '../../lib/api';
import { useAuth } from '../../lib/auth';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: '未上架', color: Colors.textMuted },
  BETA: { label: '内测中', color: Colors.warning },
  PUBLISHED: { label: '已上架', color: Colors.success },
  ARCHIVED: { label: '已归档', color: Colors.textMuted },
};

const MOCK_PROJECT: Project = {
  id: '1', title: 'PixelDrop',
  description: '一个用 vibe coding 做的像素风拖拽游戏，支持多人实时同步。游戏玩法简单但上瘾：把像素方块拖拽到正确位置，和朋友实时竞速，谁先完成谁赢。技术栈：React + WebSocket + Canvas API。',
  status: 'BETA', tags: ['游戏', '多人', '像素', '实时'], screenshots: [],
  videoUrl: undefined, webUrl: 'https://pixeldrop.demo', betaUrl: 'https://testflight.apple.com/demo',
  viewCount: 342, feedbackCount: 28,
  author: { id: '1', name: 'vintagedev', badge: '活跃创作者' },
  createdAt: '2024-05-01',
};

const MOCK_FEEDBACKS: Feedback[] = [
  { id: '1', content: '多人同步很流畅，但手机上操作有点难，蹲位太小了', type: 'GENERAL',
    author: { name: 'nova_labs' }, createdAt: '2024-05-08' },
  { id: '2', content: '发现一个 bug：两个人同时拖同一个方块会卡住', type: 'BUG',
    author: { name: 'mellow_wave' }, createdAt: '2024-05-07' },
  { id: '3', content: '希望加排行榜！', type: 'FEATURE',
    author: { name: 'launchpad_io' }, createdAt: '2024-05-06' },
];

const FEEDBACK_TYPE_COLORS: Record<string, string> = {
  BUG: Colors.error,
  FEATURE: Colors.primary,
  GENERAL: Colors.textSecondary,
};

const FEEDBACK_TYPE_LABELS: Record<string, string> = {
  BUG: '🐛 Bug',
  FEATURE: '💡 建议',
  GENERAL: '💬 反馈',
};

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(MOCK_PROJECT);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(MOCK_FEEDBACKS);
  const [loading, setLoading] = useState(false);
  const [feedbackContent, setFeedbackContent] = useState('');
  const [feedbackType, setFeedbackType] = useState<'BUG' | 'FEATURE' | 'GENERAL'>('GENERAL');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'feedback'>('info');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([fetchProject(id), fetchFeedbacks(id)])
      .then(([pRes, fRes]) => {
        setProject(pRes.data);
        setFeedbacks(fRes.data.feedbacks);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmitFeedback = async () => {
    if (!feedbackContent.trim() || !user) return;
    setSubmitting(true);
    try {
      await postFeedback(id!, { content: feedbackContent, type: feedbackType });
      setFeedbackContent('');
      const res = await fetchFeedbacks(id!);
      setFeedbacks(res.data.feedbacks);
    } catch {
      // mock: add locally
      setFeedbacks(prev => [{
        id: Date.now().toString(),
        content: feedbackContent,
        type: feedbackType,
        author: { name: user.name },
        createdAt: new Date().toISOString(),
      }, ...prev]);
      setFeedbackContent('');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !project) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 80 }} />
      </SafeAreaView>
    );
  }

  const status = STATUS_LABELS[project.status] || STATUS_LABELS.DRAFT;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.back}>← 返回</Text>
          </TouchableOpacity>
          <View style={[styles.statusBadge, { borderColor: status.color }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'info' && styles.tabActive]}
            onPress={() => setActiveTab('info')}
          >
            <Text style={[styles.tabText, activeTab === 'info' && styles.tabTextActive]}>作品信息</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'feedback' && styles.tabActive]}
            onPress={() => setActiveTab('feedback')}
          >
            <Text style={[styles.tabText, activeTab === 'feedback' && styles.tabTextActive]}>
              反馈墙 {feedbacks.length > 0 ? `(${feedbacks.length})` : ''}
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'info' ? (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* 截图 */}
            {project.screenshots[0] ? (
              <Image source={{ uri: project.screenshots[0] }} style={styles.screenshot} resizeMode="cover" />
            ) : (
              <View style={styles.screenshotPlaceholder}>
                <Text style={styles.screenshotEmoji}>📱</Text>
              </View>
            )}

            {/* 标题 & 作者 */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>{project.title}</Text>
              <View style={styles.authorRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{project.author.name[0]}</Text>
                </View>
                <Text style={styles.authorName}>{project.author.name}</Text>
                {project.author.badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{project.author.badge}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* 标签 */}
            <View style={styles.tags}>
              {project.tags.map((tag, i) => (
                <View key={tag} style={[styles.tag, { backgroundColor: Colors.tagColors[i % Colors.tagColors.length] + '20' }]}>
                  <Text style={[styles.tagText, { color: Colors.tagColors[i % Colors.tagColors.length] }]}>{tag}</Text>
                </View>
              ))}
            </View>

            {/* 描述 */}
            <Text style={styles.description}>{project.description}</Text>

            {/* 数据 */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{project.viewCount}</Text>
                <Text style={styles.statLabel}>浏览</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{project.feedbackCount}</Text>
                <Text style={styles.statLabel}>反馈</Text>
              </View>
            </View>

            {/* 体验入口 */}
            <Text style={styles.sectionTitle}>体验作品</Text>
            <View style={styles.experienceButtons}>
              {project.webUrl && (
                <TouchableOpacity
                  style={[styles.expBtn, { borderColor: Colors.primary }]}
                  onPress={() => Linking.openURL(project.webUrl!)}
                >
                  <Text style={styles.expBtnEmoji}>🌐</Text>
                  <Text style={[styles.expBtnText, { color: Colors.primary }]}>在线体验</Text>
                </TouchableOpacity>
              )}
              {project.betaUrl && (
                <TouchableOpacity
                  style={[styles.expBtn, { borderColor: Colors.warning }]}
                  onPress={() => Linking.openURL(project.betaUrl!)}
                >
                  <Text style={styles.expBtnEmoji}>🧪</Text>
                  <Text style={[styles.expBtnText, { color: Colors.warning }]}>内测链接</Text>
                </TouchableOpacity>
              )}
              {project.downloadUrl && (
                <TouchableOpacity
                  style={[styles.expBtn, { borderColor: Colors.success }]}
                  onPress={() => Linking.openURL(project.downloadUrl!)}
                >
                  <Text style={styles.expBtnEmoji}>⬇️</Text>
                  <Text style={[styles.expBtnText, { color: Colors.success }]}>下载 APK</Text>
                </TouchableOpacity>
              )}
              {!project.webUrl && !project.betaUrl && !project.downloadUrl && (
                <View style={styles.noExp}>
                  <Text style={styles.noExpText}>暂无体验入口，关注作者等待上线</Text>
                </View>
              )}
            </View>
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* 提交反馈 */}
            {user ? (
              <View style={styles.feedbackForm}>
                <Text style={styles.formTitle}>留下你的反馈</Text>
                <View style={styles.typeRow}>
                  {(['GENERAL', 'BUG', 'FEATURE'] as const).map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.typeBtn, feedbackType === t && { backgroundColor: FEEDBACK_TYPE_COLORS[t] + '20', borderColor: FEEDBACK_TYPE_COLORS[t] }]}
                      onPress={() => setFeedbackType(t)}
                    >
                      <Text style={[styles.typeBtnText, feedbackType === t && { color: FEEDBACK_TYPE_COLORS[t] }]}>
                        {FEEDBACK_TYPE_LABELS[t]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  style={styles.textInput}
                  value={feedbackContent}
                  onChangeText={setFeedbackContent}
                  placeholder="写下你的想法、建议或 bug..."
                  placeholderTextColor={Colors.textMuted}
                  multiline
                  numberOfLines={3}
                />
                <TouchableOpacity
                  style={[styles.submitBtn, (!feedbackContent.trim() || submitting) && styles.submitBtnDisabled]}
                  onPress={handleSubmitFeedback}
                  disabled={!feedbackContent.trim() || submitting}
                >
                  <Text style={styles.submitBtnText}>{submitting ? '提交中...' : '提交反馈'}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.loginToFeedback}
                onPress={() => router.push('/auth/login')}
              >
                <Text style={styles.loginToFeedbackText}>登录后才能提交反馈</Text>
              </TouchableOpacity>
            )}

            {/* 反馈列表 */}
            {feedbacks.map((fb) => (
              <View key={fb.id} style={styles.feedbackItem}>
                <View style={styles.feedbackHeader}>
                  <View style={styles.feedbackAvatar}>
                    <Text style={styles.feedbackAvatarText}>{fb.author.name[0]}</Text>
                  </View>
                  <Text style={styles.feedbackAuthor}>{fb.author.name}</Text>
                  <View style={[styles.feedbackTypeBadge, { backgroundColor: FEEDBACK_TYPE_COLORS[fb.type] + '20' }]}>
                    <Text style={[styles.feedbackTypeText, { color: FEEDBACK_TYPE_COLORS[fb.type] }]}>
                      {FEEDBACK_TYPE_LABELS[fb.type]}
                    </Text>
                  </View>
                </View>
                <Text style={styles.feedbackContent}>{fb.content}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  back: { color: Colors.primary, fontSize: 16 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  statusText: { fontSize: 12, fontWeight: '600' },
  tabs: {
    flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.border,
    paddingHorizontal: 16,
  },
  tab: { paddingVertical: 12, marginRight: 24 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { color: Colors.textMuted, fontSize: 15, fontWeight: '500' },
  tabTextActive: { color: Colors.primary, fontWeight: '700' },
  scroll: { padding: 16, paddingBottom: 40 },
  screenshot: { width: '100%', height: 220, borderRadius: 16, marginBottom: 16 },
  screenshotPlaceholder: {
    width: '100%', height: 220, borderRadius: 16, backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  screenshotEmoji: { fontSize: 64 },
  titleSection: { marginBottom: 12 },
  title: { color: Colors.text, fontSize: 24, fontWeight: '800', marginBottom: 8 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  authorName: { color: Colors.textSecondary, fontSize: 14 },
  badge: { backgroundColor: Colors.primary + '30', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { color: Colors.primary, fontSize: 11, fontWeight: '600' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  tagText: { fontSize: 13, fontWeight: '600' },
  description: { color: Colors.textSecondary, fontSize: 15, lineHeight: 22, marginBottom: 20 },
  statsRow: {
    flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 14, padding: 16,
    marginBottom: 20, borderWidth: 1, borderColor: Colors.border,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { color: Colors.text, fontSize: 24, fontWeight: '800' },
  statLabel: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.border },
  sectionTitle: { color: Colors.text, fontSize: 17, fontWeight: '700', marginBottom: 12 },
  experienceButtons: { gap: 10 },
  expBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14,
    borderRadius: 12, borderWidth: 1, backgroundColor: Colors.surface,
  },
  expBtnEmoji: { fontSize: 20 },
  expBtnText: { fontSize: 15, fontWeight: '600' },
  noExp: {
    padding: 14, borderRadius: 12, backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border,
  },
  noExpText: { color: Colors.textMuted, fontSize: 14, textAlign: 'center' },
  feedbackForm: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: Colors.border, marginBottom: 20,
  },
  formTitle: { color: Colors.text, fontSize: 16, fontWeight: '700', marginBottom: 12 },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  typeBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
    borderWidth: 1, borderColor: Colors.border,
  },
  typeBtnText: { color: Colors.textMuted, fontSize: 13, fontWeight: '500' },
  textInput: {
    backgroundColor: Colors.surfaceHigh, borderRadius: 10, padding: 12,
    color: Colors.text, fontSize: 14, minHeight: 80, textAlignVertical: 'top',
    marginBottom: 12,
  },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: 10, padding: 12, alignItems: 'center' },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  loginToFeedback: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: Colors.border, alignItems: 'center', marginBottom: 20,
  },
  loginToFeedbackText: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
  feedbackItem: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: Colors.border, marginBottom: 10,
  },
  feedbackHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  feedbackAvatar: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  feedbackAvatarText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  feedbackAuthor: { color: Colors.textSecondary, fontSize: 13, flex: 1 },
  feedbackTypeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  feedbackTypeText: { fontSize: 11, fontWeight: '600' },
  feedbackContent: { color: Colors.text, fontSize: 14, lineHeight: 20 },
});
