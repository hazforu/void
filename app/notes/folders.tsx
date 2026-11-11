import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Plus } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Typography, Spacing } from '@/constants/Theme';
import { useFolders } from '@/constants/FoldersStore';
import {
  FolderCard,
  CreateFolderModal
} from '@/components/FolderCard';

export default function FoldersScreen() {
  const router = useRouter();
  const { folders, addFolder } = useFolders();
  const [createModalVisible, setCreateModalVisible] = useState(false);

  return (
    <View style={styles.screenWrapper}>
      <View style={styles.headerBar}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color="#FAF5EE" strokeWidth={2} />
        </Pressable>

        <Text style={styles.headerTitle}>Folders</Text>

        <Pressable
          style={styles.newFolderHeaderButton}
          onPress={() => setCreateModalVisible(true)}
          accessibilityLabel="Create new folder"
        >
          <Plus size={15} color="#FAF5EE" strokeWidth={2.2} />
          <Text style={styles.newFolderHeaderText}>New folder</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.folderCountLabel}>{folders.length} FOLDERS</Text>

        <View style={styles.folderGrid}>
          {folders.map((folder) => (
            <FolderCard
              key={folder.id}
              folder={folder}
              onPress={() => { }}
            />
          ))}
        </View>
      </ScrollView>

      <CreateFolderModal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onCreate={addFolder}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: Palette.obsidianBg,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Platform.OS === 'ios' ? 52 : 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Palette.obsidianBorder,
    backgroundColor: Palette.obsidianBg,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  headerTitle: {
    fontFamily: Typography.serif,
    fontSize: 20,
    fontWeight: '600',
    color: '#FAF5EE',
    letterSpacing: -0.3,
  },
  newFolderHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
  },
  newFolderHeaderText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '500',
    color: '#FAF5EE',
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.base,
    paddingTop: 16,
    paddingBottom: 80,
  },
  folderCountLabel: {
    fontFamily: Typography.mono,
    fontSize: 11,
    letterSpacing: 1.2,
    color: '#A89E96',
    marginBottom: 14,
  },
  folderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 11,
  },
});

