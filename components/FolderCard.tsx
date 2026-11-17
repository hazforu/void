import React, { useState } from 'react';
import { StyleSheet, View, Text, Pressable, Modal, TextInput } from 'react-native';
import {
  FolderPlus,
  Folder,
  Lightbulb,
  CheckSquare,
  Feather,
  BookMarked,
  Quote,
  Archive
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { Typography } from '@/constants/Theme';
import { FolderItem } from '@/constants/FoldersStore';

export function FolderIconBadge({
  iconName,
  size = 18,
  color = '#FAF5EE'
}: {
  iconName: string;
  size?: number;
  color?: string;
}) {
  switch (iconName) {
    case 'ideas':
      return <Lightbulb size={size} color={color} strokeWidth={1.6} />;
    case 'plans':
      return <CheckSquare size={size} color={color} strokeWidth={1.6} />;
    case 'poems':
      return <Feather size={size} color={color} strokeWidth={1.6} />;
    case 'stories':
      return <BookMarked size={size} color={color} strokeWidth={1.6} />;
    case 'lines':
      return <Quote size={size} color={color} strokeWidth={1.6} />;
    default:
      return <Archive size={size} color={color} strokeWidth={1.6} />;
  }
}

export function renderNoteFolderIcon(folderName?: string) {
  if (!folderName) return null;
  const lower = folderName.trim().toLowerCase();
  if (lower.includes('idea')) {
    return <Lightbulb size={15} color="#A89E96" strokeWidth={1.5} />;
  }
  if (lower.includes('poem')) {
    return <Feather size={15} color="#A89E96" strokeWidth={1.5} />;
  }
  if (lower.includes('plan')) {
    return <CheckSquare size={15} color="#A89E96" strokeWidth={1.5} />;
  }
  if (lower.includes('storie') || lower.includes('story')) {
    return <BookMarked size={15} color="#A89E96" strokeWidth={1.5} />;
  }
  if (lower.includes('line') || lower.includes('quote')) {
    return <Quote size={15} color="#A89E96" strokeWidth={1.5} />;
  }
  return <Folder size={15} color="#A89E96" strokeWidth={1.5} />;
}

export function FolderCard({
  folder,
  onPress,
  isSelected
}: {
  folder: FolderItem;
  onPress?: () => void;
  isSelected?: boolean;
}) {
  return (
    <Pressable
      style={[
        styles.folderTile,
        isSelected && styles.folderTileSelected
      ]}
      onPress={onPress}
    >
      <View
        style={[
          styles.folderTileIconWrapper,
          isSelected && styles.folderTileIconWrapperSelected
        ]}
      >
        <FolderIconBadge iconName={folder.icon} />
      </View>
      <View style={styles.folderTileTextColumn}>
        <Text style={styles.folderTileName} numberOfLines={1}>
          {folder.name}
        </Text>
        <Text style={styles.folderTileCount}>
          {folder.count ?? 0} notes
        </Text>
      </View>
    </Pressable>
  );
}

export function NewFolderTile({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      style={styles.newFolderTileDashed}
      onPress={onPress}
      accessibilityLabel="Create new folder"
    >
      <FolderPlus size={18} color="#A89E96" strokeWidth={1.6} />
      <Text style={styles.newFolderTileText}>New folder</Text>
    </Pressable>
  );
}

export function CreateFolderModal({
  visible,
  onClose,
  onCreate
}: {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}) {
  const [folderName, setFolderName] = useState('');

  const handleConfirm = () => {
    if (folderName.trim()) {
      onCreate(folderName.trim());
      setFolderName('');
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdropOverlay} onPress={onClose}>
        <View style={styles.newFolderDialog}>
          <Text style={styles.newFolderDialogTitle}>Create New Folder</Text>
          <TextInput
            style={styles.newFolderInput}
            placeholder="Folder name (e.g. Reflections)"
            placeholderTextColor="#736B63"
            value={folderName}
            onChangeText={setFolderName}
            autoFocus
          />
          <View style={styles.newFolderButtonsRow}>
            <Pressable style={styles.newFolderCancelBtn} onPress={onClose}>
              <Text style={styles.newFolderCancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.newFolderConfirmBtn} onPress={handleConfirm}>
              <Text style={styles.newFolderConfirmText}>Create</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  folderTile: {
    width: '48.5%',
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingVertical: 9.5,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 50,
  },
  folderTileSelected: {
    borderColor: '#FAF5EE',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  folderTileIconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderTileIconWrapperSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  folderTileTextColumn: {
    flex: 1,
  },
  folderTileName: {
    fontFamily: Typography.sans,
    fontSize: 13.5,
    fontWeight: '500',
    color: '#FAF5EE',
  },
  folderTileCount: {
    fontFamily: Typography.mono,
    fontSize: 10.5,
    color: '#A89E96',
    marginTop: 1.5,
  },
  newFolderTileDashed: {
    width: '48.5%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
    paddingVertical: 9.5,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 50,
  },
  newFolderTileText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: '#A89E96',
  },
  modalBackdropOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  newFolderDialog: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#161310',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    padding: 20,
  },
  newFolderDialogTitle: {
    fontFamily: Typography.serif,
    fontSize: 17,
    fontWeight: '600',
    color: '#FAF5EE',
    marginBottom: 16,
  },
  newFolderInput: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#FAF5EE',
    fontFamily: Typography.sans,
    fontSize: 14,
    marginBottom: 18,
  },
  newFolderButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  newFolderCancelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  newFolderCancelText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: '#A89E96',
  },
  newFolderConfirmBtn: {
    backgroundColor: '#FAF5EE',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  newFolderConfirmText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: '#0C0A09',
  },
});

