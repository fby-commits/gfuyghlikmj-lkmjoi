import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { fetchDashboard } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import type { Project } from '../../lib/api';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: '未上架', color: Colors.textMuted },
  BETA: { label: '内测中', color: Colors.warning },
  PUBLISHED: { label: '已上架', color: Colors.success },
  ARCHIVED: { label: '已归档', color: Colors.textMuted },
};

export default function DashboardScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [data, setData] = useState<{
    projects: Project[];
    totalViews: number;
    totalFeedbacks: number;
    draft: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (refresh = false) => {
    if (!user) return;
    try {
      refresh ? setRefreshing(true) : setLoading(true);
      const res = await fetchDashboard();
      setData(res.data);
    } catch {
      // mock
      setData({
        projects: [
          {
            id: '1', title: 'PixelDrop', description: '像素风拖拽游戏',
            status: 'BETA', tags: ['游戏'], screenshots: [],
            viewCount: 342, feedbackCount: 28,
            author: { id: user.id, name: user.name },
            createdAt: '2024-05-01',
          },
        ],
        totalViews: 342,
        totalFeedbacks: 28,
        draft: 1,
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, [user]);

  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loginPrompt}>
          <Text style={styles.loginEmoji}>👋</Text>
          <Text style={styles.loginTitle}>登录后查看你的作品</Text>
          <Text style={styles.loginSub}>管理作品、查看数据、接收反馈</Text>
          <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/auth/login')}>
            <Text style={styles.loginBtnText}>去登录</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={Colors.primary} />
        }
      >
        {/* 用户信息 */}
        <View style={styles.profileCard}>
          <View style={styles.profileLeft}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.name[0]}</Text>
            </View>
            <View>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={signOut}>
            <Text style={styles.signOut}>退出</Text>
          </TouchableOpacity>
        </View>

        {/* 数据概览 */}
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
        ) : data ? (
          <>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{data.projects.length}</Text>
                <Text style={styles.statLabel}>作品数</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{data.totalViews}</Text>
                <Text style={styles.statLabel}>总浏览</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{data.totalFeedbacks}</Text>
                <Text style={styles.statLabel}>总反馈</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{data.draft}</Text>
                <Text style={styles.statLabel}>草稿</Text>
              </View>
            </View>

            {/* 作品列表 */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>我的作品</Text>
              <TouchableOpacity onPress={() => router.push('/create')}>
                <Text style={styles.sectionAction}>+ 新建</Text>
              </TouchableOpacity>
            </View>

            {data.projects.map((p) => {
              const status = STATUS_LABELS[p.status] || STATUS_LABELS.DRAFT;
              return (
                <TouchableOpacity
                  key={p.id}
                  style={styles.projectRow}
                  onPress={() => router.push(`/project/${p.id}`)}
                  activeOpacity={0.8}
                >
                  <View style={styles.projectInfo}>
                    <Text style={styles.projectTitle}>{p.title}</Text>
                    <Text style={[styles.projectStatus, { color: status.color }]}>
                      {status.label}
                    </Text>
                  </View>
                  <View style={styles.projectStats}>
                    <Text style={styles.projectStat}>👁 {p.viewCount}</Text>
                    <Text style={styles.projectStat}>💬 {p.feedbackCount}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 16, paddingBottom: 40 },
  loginPrompt: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  loginEmoji: { fontSize: 64, marginBottom: 16 },
  loginTitle: { color: Colors.text, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  loginSub: { color: Colors.textSecondary, fontSize: 14, textAlign: 'center', marginBottom: 28 },
  loginBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 32, paddingVertical: 14,
    borderRadius: 14,
  },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  profileCard: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: Colors.border, marginBottom: 16,
  },
  profileLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  userName: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  userEmail: { color: Colors.textSecondary, fontSize: 13, marginTop: 2 },
  signOut: { color: Colors.error, fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: 12, padding: 12,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.border,
  },
  statValue: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  statLabel: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { color: Colors.text, fontSize: 17, fontWeight: '700' },
  sectionAction: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
  projectRow: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: Colors.border, marginBottom: 10,
  },
  projectInfo: { flex: 1, marginRight: 12 },
  projectTitle: { color: Colors.text, fontSize: 15, fontWeight: '600', marginBottom: 4 },
  projectStatus: { fontSize: 12, fontWeight: '500' },
  projectStats: { flexDirection: 'row', gap: 12 },
  projectStat: { color: Colors.textMuted, fontSize: 12 },
});
