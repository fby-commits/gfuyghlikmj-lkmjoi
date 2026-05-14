import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { ProjectCard } from '../../components/ProjectCard';
import { fetchFeatured, type Project } from '../../lib/api';

const MOCK_FEATURED: Project[] = [
  {
    id: '4', title: 'ShipFast', description: '面向独立开发者的发布流程自动化工具，一键打包 + 发布 + 通知。',
    status: 'PUBLISHED', tags: ['工具', '开发者', '自动化'], screenshots: [],
    viewCount: 1203, feedbackCount: 94,
    author: { id: '4', name: 'launchpad_io', badge: '精选创作者' },
    createdAt: '2024-03-15',
  },
  {
    id: '2', title: 'FlowNote', description: '极简流式笔记 App，想法和代码片段混排，AI 整理。',
    status: 'PUBLISHED', tags: ['效率', 'AI', '笔记'], screenshots: [],
    viewCount: 891, feedbackCount: 67,
    author: { id: '2', name: 'nova_labs' },
    createdAt: '2024-04-20',
  },
];

export default function ExploreScreen() {
  const [projects, setProjects] = useState<Project[]>(MOCK_FEATURED);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (refresh = false) => {
    try {
      refresh ? setRefreshing(true) : setLoading(true);
      const res = await fetchFeatured();
      setProjects(res.data.projects);
    } catch {
      // keep mock data
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>⭐ 精选作品</Text>
        <Text style={styles.subtitle}>编辑精心挑选的优质 vibe coding 作品</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ProjectCard project={item} style={styles.card} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={Colors.primary} />
          }
          ListHeaderComponent={
            <View style={styles.featuredBanner}>
              <Text style={styles.bannerEmoji}>🏆</Text>
              <Text style={styles.bannerTitle}>本周精选</Text>
              <Text style={styles.bannerSub}>每周更新，发现最有创意的作品</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  title: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  subtitle: { color: Colors.textMuted, fontSize: 13, marginTop: 4 },
  featuredBanner: {
    backgroundColor: Colors.primary + '15',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  bannerEmoji: { fontSize: 40, marginBottom: 8 },
  bannerTitle: { color: Colors.text, fontSize: 18, fontWeight: '700', marginBottom: 4 },
  bannerSub: { color: Colors.textSecondary, fontSize: 13 },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  card: { marginBottom: 16 },
});
