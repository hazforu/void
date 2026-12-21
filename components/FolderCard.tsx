import { useState } from 'react';
import { StyleSheet, View, Text, Pressable, Modal, TextInput } from 'react-native';
import {
  FolderPlus,
  Folder,
  Lightbulb,
  CheckSquare,
  Feather,
  BookMarked
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { FolderItem } from '@/constants/FoldersStore';
import { useKeyboardOffset } from '@/utils/useKeyboardOffset';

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
    default:
      return <Folder size={size} color={color} strokeWidth={1.6} />;
  }
}

export function renderNoteFolderIcon(folderName?: string, size = 16, color = '#EDE4D8') {
  if (!folderName) return null;
  const lower = folderName.trim().toLowerCase();
  if (lower.includes('idea')) {
    return <Lightbulb size={size} color={color} strokeWidth={1.6} />;
  }
  if (lower.includes('poem')) {
    return <Feather size={size} color={color} strokeWidth={1.6} />;
  }
  if (lower.includes('plan')) {
    return <CheckSquare size={size} color={color} strokeWidth={1.6} />;
  }
  if (lower.includes('storie') || lower.includes('story')) {
    return <BookMarked size={size} color={color} strokeWidth={1.6} />;
  }
  return <Folder size={size} color={color} strokeWidth={1.6} />;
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
      <View style={styles.newFolderIconWrapper}>
        <FolderPlus size={16} color={Palette.warmApricot} strokeWidth={1.8} />
      </View>
      <View style={styles.folderTileTextColumn}>
        <Text style={styles.newFolderTileText} numberOfLines={1}>New folder</Text>
        <Text style={styles.newFolderTileSub} numberOfLines={1}>Create</Text>
      </View>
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
  const { keyboardOffset, onContainerLayout } = useKeyboardOffset(visible);
  const canCreate = folderName.trim().length > 0;

  const handleConfirm = () => {
    if (canCreate) {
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
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        onLayout={onContainerLayout}
        style={[
          styles.modalBackdropOverlay,
          keyboardOffset > 0 ? { paddingBottom: keyboardOffset + 24 } : null
        ]}
        onPress={onClose}
      >
        <Pressable style={styles.newFolderDialog} onPress={() => { }}>
          <Text style={styles.newFolderDialogTitle}>Create New Folder</Text>
          <TextInput
            style={styles.newFolderInput}
            placeholder="Folder name (e.g. Reflections)"
            placeholderTextColor={Palette.obsidianTextSubtle}
            value={folderName}
            onChangeText={setFolderName}
            onSubmitEditing={handleConfirm}
            returnKeyType="done"
            autoFocus
          />
          <View style={styles.newFolderButtonsRow}>
            <Pressable style={styles.newFolderCancelBtn} onPress={onClose}>
              <Text style={styles.newFolderCancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.newFolderConfirmBtn, !canCreate && styles.newFolderConfirmBtnDisabled]}
              onPress={handleConfirm}
              disabled={!canCreate}
            >
              <Text style={[styles.newFolderConfirmText, !canCreate && styles.newFolderConfirmTextDisabled]}>
                Create
              </Text>
            </Pressable>
          </View>
        </Pressable>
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
    borderColor: Palette.warmApricot,
    backgroundColor: Palette.pillActiveBg,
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
    backgroundColor: 'rgba(212, 163, 115, 0.22)',
  },
  folderTileTextColumn: {
    flex: 1,
  },
  folderTileName: {
    ...font('sans', '500'),
    fontSize: 13.5,
    color: '#FAF5EE',
  },
  folderTileCount: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: '#A89E96',
    marginTop: 1.5,
  },
  newFolderTileDashed: {
    width: '48.5%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.24)',
    backgroundColor: 'rgba(212, 163, 115, 0.05)',
    paddingVertical: 9.5,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 50,
  },
  newFolderIconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: 'rgba(212, 163, 115, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newFolderTileText: {
    ...font('sans', '500'),
    fontSize: 13.5,
    color: Palette.pillActiveText,
  },
  newFolderTileSub: {
    ...font('sans', '400'),
    fontSize: 11,
    color: '#968C83',
    marginTop: 1.5,
  },
  modalBackdropOverlay: {
    flex: 1,
    backgroundColor: 'rgba(6, 5, 4, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  newFolderDialog: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#16120F',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    padding: 20,
  },
  newFolderDialogTitle: {
    ...font('serif', '600'),
    fontSize: 17,
    color: '#FAF5EE',
    marginBottom: 14,
  },
  newFolderInput: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: '#FAF5EE',
    ...font('sans', '400'),
    fontSize: 14,
    marginBottom: 16,
  },
  newFolderButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
  },
  newFolderCancelBtn: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  newFolderCancelText: {
    ...font('sans', '500'),
    fontSize: 13.5,
    color: '#C7B9AB',
  },
  newFolderConfirmBtn: {
    backgroundColor: Palette.ctaBg,
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  newFolderConfirmBtnDisabled: {
    backgroundColor: 'rgba(212, 163, 115, 0.22)',
  },
  newFolderConfirmText: {
    ...font('sans', '600'),
    fontSize: 13.5,
    color: Palette.ctaText,
  },
  newFolderConfirmTextDisabled: {
    color: '#9A826B',
  },
});

