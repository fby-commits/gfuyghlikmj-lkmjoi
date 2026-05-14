import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';

interface TagItem {
  name: string;
  count?: number;
}

interface Props {
  tags: TagItem[];
  selected: string | null;
  onSelect: (tag: string | null) => void;
}

export function TagFilter({ tags, selected, onSelect }: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.tag, !selected && styles.tagActive]}
        onPress={() => onSelect(null)}
      >
        <Text style={[styles.tagText, !selected && styles.tagTextActive]}>全部</Text>
      </TouchableOpacity>
      {tags.map((tag, i) => {
        const color = Colors.tagColors[i % Colors.tagColors.length];
        const isActive = selected === tag.name;
        return (
          <TouchableOpacity
            key={tag.name}
            style={[styles.tag, isActive && { backgroundColor: color + '20', borderColor: color }]}
            onPress={() => onSelect(isActive ? null : tag.name)}
          >
            <Text style={[styles.tagText, isActive && { color }]}>
              {tag.name}
              {tag.count ? ` ${tag.count}` : ''}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 4,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagActive: {
    backgroundColor: Colors.primary + '20',
    borderColor: Colors.primary,
  },
  tagText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  tagTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
});
