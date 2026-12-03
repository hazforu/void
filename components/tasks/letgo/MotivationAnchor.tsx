import { useState } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { ImagePlus, X } from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { pickAndSaveLocalPhoto, resolveJournalPhotoUri } from '@/utils/media';

export function MotivationPhotoField({
  photo,
  onChange,
  label = 'MOTIVATION PHOTO (OPTIONAL)'
}: {
  photo?: string;
  onChange: (filename: string | undefined) => void;
  label?: string;
}) {
  const [picking, setPicking] = useState(false);

  const handlePick = async () => {
    if (picking) return;
    setPicking(true);
    try {
      const saved = await pickAndSaveLocalPhoto();
      if (saved) onChange(saved);
    } finally {
      setPicking(false);
    }
  };

  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {photo ? (
        <View style={styles.previewCard}>
          <Image
            source={resolveJournalPhotoUri(photo)}
            style={styles.previewImage}
            contentFit="cover"
            transition={150}
          />
          <View style={styles.previewActions}>
            <Pressable style={styles.replaceBtn} onPress={handlePick} disabled={picking}>
              <Text style={styles.replaceBtnText}>Change photo</Text>
            </Pressable>
            <Pressable
              style={styles.removeBtn}
              onPress={() => onChange(undefined)}
              accessibilityLabel="Remove motivation photo"
            >
              <X size={15} color={Palette.obsidianText} />
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          style={styles.emptyPickerBtn}
          onPress={handlePick}
          disabled={picking}
          accessibilityLabel="Add motivation photo"
        >
          <ImagePlus size={18} color={Palette.warmApricot} />
          <View style={styles.emptyTextCol}>
            <Text style={styles.emptyTitle}>Add a photo to remind you why</Text>
            <Text style={styles.emptySub}>Shown when pausing an urge or logging a slip</Text>
          </View>
        </Pressable>
      )}
    </View>
  );
}

export function MotivationAnchorBanner({
  photo,
  whyIStarted,
  eyebrow = 'REMEMBER WHY YOU STARTED'
}: {
  photo?: string;
  whyIStarted?: string;
  eyebrow?: string;
}) {
  const cleanWhy = (whyIStarted || '').trim();
  if (!photo && !cleanWhy) return null;

  return (
    <View style={styles.anchorCard}>
      <Text style={styles.anchorEyebrow}>{eyebrow}</Text>
      {Boolean(photo) && (
        <Image
          source={resolveJournalPhotoUri(photo!)}
          style={styles.anchorPhoto}
          contentFit="cover"
          transition={150}
        />
      )}
      {Boolean(cleanWhy) && (
        <Text style={styles.anchorQuote}>"{cleanWhy}"</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: {
    marginBottom: 16
  },
  fieldLabel: {
    ...font('sans', '600'),
    fontSize: 11,
    color: Palette.obsidianTextSubtle,
    letterSpacing: 0.7,
    marginBottom: 8
  },
  emptyPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.22)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  emptyTextCol: {
    flex: 1
  },
  emptyTitle: {
    ...font('sans', '500'),
    fontSize: 13.5,
    color: Palette.obsidianText
  },
  emptySub: {
    ...font('sans', '400'),
    fontSize: 11.5,
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  previewCard: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)'
  },
  previewImage: {
    width: '100%',
    height: 150
  },
  previewActions: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  replaceBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(12, 10, 9, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)'
  },
  replaceBtnText: {
    ...font('sans', '500'),
    fontSize: 12,
    color: Palette.obsidianText
  },
  removeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(12, 10, 9, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  anchorCard: {
    width: '100%',
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
    gap: 10
  },
  anchorEyebrow: {
    ...font('sans', '600'),
    fontSize: 10.5,
    letterSpacing: 0.9,
    color: Palette.warmApricot
  },
  anchorPhoto: {
    width: '100%',
    height: 168,
    borderRadius: 12
  },
  anchorQuote: {
    ...font('serif', '400'),
    fontSize: 14,
    lineHeight: 20,
    color: Palette.obsidianText,
    fontStyle: 'italic'
  }
});
