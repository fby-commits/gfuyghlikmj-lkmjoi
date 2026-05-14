import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { ProjectCard } from '../../components/ProjectCard';
import { SearchBar } from '../../components/SearchBar';
import { TagFilter } from '../../components/TagFilter';
import { fetchProjects, fetchTags, type Project } from '../../lib/api';
import { useAuth } from '../../lib/auth';

// Mock data for offline/dev
const MOCK_PROJECTS: Project[] = [
  {
    id: '1', title: 'PixelDrop', description: '一个用 vibe coding 做的像素风拖拽游戏，支持多人实时同步。',
    status: 'BETA', tags: ['游戏', '多人', '像素'], screenshots: [],
    viewCount: 342, feedbackCount: 28,
    author: { id: '1', name: 'vintagedev', badge: '活跃创作者' },
    createdAt: '2024-05-01',
  },
  {
    id: '2', title: 'FlowNote', description: '极简流式笔记 App，想法和代码片段混排，AI 整理。',
    status: 'PUBLISHED', tags: ['效率', 'AI', '笔记'], screenshots: [],
    viewCount: 891, feedbackCount: 67,
    author: { id: '2', name: 'nova_labs' },
    createdAt: '2024-04-20',
  },
  {
    id: '3', title: 'SoundBrush', description: '把你的手绘转成音乐，纯前端 AI 推理，零延迟。',
    status: 'DRAFT', tags: ['音乐', 'AI', '创意'], screenshots: [],
    viewCount: 156, feedbackCount: 12,
    author: { id: '3', name: 'mellow_wave', badge: '新人作者' },
    createdAt: '2024-05-10',
  },
  {
    id: '4', title: 'ShipFast', description: '面向独立开发者的发布流程自动化工具，一键打包 + 发布 + 通知。',
    status: 'PUBLISHED', tags: ['工具', '开发者', '自动化'], screenshots: [],
    viewCount: 1203, feedbackCount: 94,
    author: { id: '4', name: 'launchpad_io', badge: '精选创作者' },
    createdAt: '2024-03-15',
  },
];

const MOCK_TAGS = [
  { name: '游戏', count: 12 }, { name: 'AI', count: 28 }, { name: '工具', count: 19 },
  { name: '效率', count: 15 }, { name: '创意', count: 9 }, { name: '多人', count: 6 },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [tags, setTags] = useState(MOCK_TAGS);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);
      const [pRes, tRes] = await Promise.all([
        fetchProjects({ tag: selectedTag || undefined, search: search || undefined }),
        fetchTags(),
      ]);
      setProjects(pRes.data.projects);
      setTags(tRes.data.tags);
    } catch {
      // API 不可用时保持 mock 数据
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedTag, search]);

  useEffect(() => { load(); }, [load]);

  const filtered = projects.filter(p => {
    const matchTag = !selectedTag || p.tags.includes(selectedTag);
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase())
      || p.description.toLowerCase().includes(search.toLowerCase());
    return matchTag && matchSearch;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Vibe Showcase</Text>
          <Text style={styles.headerSub}>发现 vibe coding 好作品</Text>
        </View>
        <TouchableOpacity
          style={styles.avatarBtn}
          onPress={() => user ? router.push('/(tabs)/dashboard') : router.push('/auth/login')}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user ? user.name[0] : '?'}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          onClear={() => setSearch('')}
        />
      </View>

      {/* Tag filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tagScroll}
      >
        <TagFilter tags={tags} selected={selectedTag} onSelect={setSelectedTag} />
      </ScrollView>

      {/* Projects list */}
      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProjectCard project={item} style={styles.card} />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load(true)}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🌱</Text>
              <Text style={styles.emptyText}>没有找到作品</Text>
            </View>
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => user ? router.push('/create') : router.push('/auth/login')}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+ 发布作品</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12,
  },
  headerTitle: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  headerSub: { color: Colors.textMuted, fontSize: 13, marginTop: 2 },
  avatarBtn: {},
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  searchContainer: { paddingHorizontal: 16, marginBottom: 10 },
  tagScroll: { paddingHorizontal: 16, paddingBottom: 10 },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  card: { marginBottom: 16 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: Colors.textSecondary, fontSize: 16 },
  fab: {
    position: 'absolute', bottom: 80, right: 20,
    backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 14,
    borderRadius: 28, elevation: 6,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8,
  },
  fabText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
