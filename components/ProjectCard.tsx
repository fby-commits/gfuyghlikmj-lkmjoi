import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ViewStyle } from 'react-native';
import { Colors } from '../constants/Colors';
import type { Project } from '../lib/api';
import { useRouter } from 'expo-router';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: '未上架', color: Colors.textMuted },
  BETA: { label: '内测中', color: Colors.warning },
  PUBLISHED: { label: '已上架', color: Colors.success },
  ARCHIVED: { label: '已归档', color: Colors.textMuted },
};

interface Props {
  project: Project;
  style?: ViewStyle;
}

export function ProjectCard({ project, style }: Props) {
  const router = useRouter();
  const status = STATUS_LABELS[project.status] || STATUS_LABELS.DRAFT;

  return (
    <TouchableOpacity
      style={[styles.card, style]}
      onPress={() => router.push(`/project/${project.id}`)}
      activeOpacity={0.85}
    >
      {/* 截图预览 */}
      <View style={styles.imageContainer}>
        {project.screenshots[0] ? (
          <Image source={{ uri: project.screenshots[0] }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>📱</Text>
          </View>
        )}
        <View style={[styles.statusBadge, { borderColor: status.color }]}>
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      {/* 内容 */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{project.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{project.description}</Text>

        {/* 标签 */}
        <View style={styles.tags}>
          {project.tags.slice(0, 3).map((tag, i) => (
            <View key={tag} style={[styles.tag, { backgroundColor: Colors.tagColors[i % Colors.tagColors.length] + '20' }]}>
              <Text style={[styles.tagText, { color: Colors.tagColors[i % Colors.tagColors.length] }]}>
                {tag}
              </Text>
            </View>
          ))}
        </View>

        {/* 作者 & 数据 */}
        <View style={styles.footer}>
          <View style={styles.author}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{project.author.name[0]}</Text>
            </View>
            <Text style={styles.authorName} numberOfLines={1}>{project.author.name}</Text>
            {project.author.badge && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{project.author.badge}</Text>
              </View>
            )}
          </View>
          <View style={styles.stats}>
            <Text style={styles.stat}>👁 {project.viewCount}</Text>
            <Text style={styles.stat}>💬 {project.feedbackCount}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imageContainer: {
    height: 180,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    fontSize: 48,
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: Colors.surface + 'CC',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  content: {
    padding: 14,
  },
  title: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  avatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  authorName: {
    color: Colors.textSecondary,
    fontSize: 12,
    flex: 1,
  },
  badge: {
    backgroundColor: Colors.primary + '30',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '600',
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    color: Colors.textMuted,
    fontSize: 12,
  },
});
