import { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput,
  Image
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronRight,
  Sprout,
  Pause
} from 'lucide-react-native';

import { Palette } from '@/constants/Colors';
import { font } from '@/constants/Theme';
import { useScale } from '@/constants/Responsive';
import {
  ResetJourney,
  FireflyMemory,
  getMilestonesForTarget
} from '@/constants/TasksStore';
import {
  LetGoHeroBanner,
  JarIconSvg
} from '@/components/tasks/letgo/LetGoIllustrations';
import { MilestoneTrack } from '@/components/tasks/letgo/MilestoneTrack';
import { StartGoalModal } from '@/components/tasks/letgo/StartGoalModal';
import { ThePauseModal } from '@/components/tasks/letgo/ThePauseModal';
import { SlipReflectionModal } from '@/components/tasks/letgo/SlipReflectionModal';
import { MilestoneCelebrationModal } from '@/components/tasks/letgo/MilestoneCelebrationModal';
import { GoalDetailsModal } from '@/components/tasks/letgo/GoalDetailsModal';
import { FireflyJarModal } from '@/components/tasks/letgo/FireflyJarModal';
import { PullableBottomSheet } from '@/components/PullableBottomSheet';
import { MotivationPhotoField } from '@/components/tasks/letgo/MotivationAnchor';
import { resolveJournalPhotoUri } from '@/utils/media';

export interface LetGoTabProps {
  reset: ResetJourney;
  fireflies: FireflyMemory[];
  hasUnreadFirefly: boolean;
  setupReset: (behavior: string, targetDays: number, whyIStarted: string, motivationPhoto?: string) => void;
  updateReset: (updates: Partial<ResetJourney>) => void;
  recordSlip: (trigger: string, note?: string) => void;
  recordUrgeResisted: () => void;
  releaseAllFireflies: () => void;
  clearUnreadFirefly: () => void;
}

export function LetGoTab({
  reset,
  fireflies,
  hasUnreadFirefly,
  setupReset,
  updateReset,
  recordSlip,
  recordUrgeResisted,
  releaseAllFireflies,
  clearUnreadFirefly
}: LetGoTabProps) {
  const insets = useSafeAreaInsets();
  const { sc, fs } = useScale();

  const [letGoToastMessage, setLetGoToastMessage] = useState<string | null>(null);
  const [showStartGoal, setShowStartGoal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [showGoalDetails, setShowGoalDetails] = useState(false);
  const [showFireflyJar, setShowFireflyJar] = useState(false);
  const [showEditWhySheet, setShowEditWhySheet] = useState(false);
  const [editWhyText, setEditWhyText] = useState('');
  const [editWhyPhoto, setEditWhyPhoto] = useState<string | undefined>(undefined);

  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [milestoneModalDays, setMilestoneModalDays] = useState(3);
  const [milestoneModalEarned, setMilestoneModalEarned] = useState(false);
  const [milestoneModalDaysLeft, setMilestoneModalDaysLeft] = useState(0);

  const showLetGoToast = (msg: string) => {
    setLetGoToastMessage(msg);
    setTimeout(() => {
      setLetGoToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  return (
    <View style={styles.tabContentContainer}>
      {letGoToastMessage && (
        <View style={styles.letGoToastBanner} pointerEvents="none">
          <Sprout size={sc(16)} color={Palette.warmApricot} />
          <Text style={[styles.letGoToastText, { fontSize: fs(12.5) }]}>
            {letGoToastMessage}
          </Text>
        </View>
      )}

      <View
        pointerEvents="none"
        style={styles.fixedLetGoIllustrationWrapper}
      >
        <Image
          source={require('@/assets/illustration/letgobackground.webp')}
          style={styles.fixedLetGoIllustration}
          resizeMode="stretch"
        />
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: 6, paddingBottom: insets.bottom + 100 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.letGoContainer}>
          <View style={styles.letGoHeroWrap}>
            <LetGoHeroBanner width={sc(345)} height={sc(165)} />
          </View>

          {reset.active ? (
            <>
              <Pressable
                style={styles.activeGoalCard}
                onPress={() => setShowGoalDetails(true)}
                accessibilityLabel="Goal details"
              >
                <View style={styles.activeGoalTopRow}>
                  <Text style={[styles.activeGoalBehaviorTitle, { fontSize: fs(18) }]}>
                    {reset.behavior}
                  </Text>
                </View>

                <Text style={[styles.activeGoalStreakNum, { fontSize: fs(38) }]}>
                  {reset.cleanStreakDays}{' '}
                  {reset.cleanStreakDays === 1 ? 'day' : 'days'}
                </Text>
                <Text
                  style={[
                    styles.activeGoalStreakSub,
                    { fontSize: fs(13) },
                    reset.bestStreak === 0 && { marginBottom: 16 }
                  ]}
                >
                  {reset.cleanStreakDays === 0 ? 'Fresh start' : 'Current streak'}
                </Text>
                {reset.bestStreak > 0 && (
                  <Text style={[styles.activeGoalTotalDaysText, { fontSize: fs(12) }]}>
                    Best streak: {reset.bestStreak} {reset.bestStreak === 1 ? 'day' : 'days'}
                  </Text>
                )}

                <View style={styles.activeGoalProgressBarTrack}>
                  <View
                    style={[
                      styles.activeGoalProgressBarFill,
                      {
                        width: `${Math.min(
                          100,
                          Math.round(
                            (reset.cleanStreakDays / Math.max(1, reset.targetDays)) * 100
                          )
                        )}%`
                      }
                    ]}
                  />
                </View>

                <View style={styles.activeGoalProgressLabelsRow}>
                  <Text style={[styles.activeGoalProgressLeft, { fontSize: fs(12) }]}>
                    {reset.cleanStreakDays} / {reset.targetDays} days
                  </Text>
                  <Text style={[styles.activeGoalProgressRight, { fontSize: fs(12) }]}>
                    {reset.targetDays}-day goal
                  </Text>
                </View>
              </Pressable>

              <Pressable
                style={styles.primaryUrgeCta}
                onPress={() => setShowPauseModal(true)}
                accessibilityLabel="I feel an urge"
              >
                <Pause size={sc(16)} color={Palette.ctaText} fill={Palette.ctaText} />
                <Text style={[styles.primaryUrgeCtaText, { fontSize: fs(15) }]}>
                  {'  '}I feel an urge{'  '}→
                </Text>
              </Pressable>

              <Pressable
                style={styles.logSlipLink}
                onPress={() => setShowSlipModal(true)}
                accessibilityLabel="Log a slip"
              >
                <Text style={[styles.logSlipLinkText, { fontSize: fs(13) }]}>Log a slip</Text>
              </Pressable>

              <Pressable
                style={styles.whyStartedRow}
                onPress={() => {
                  setEditWhyText(reset.whyIStarted || '');
                  setEditWhyPhoto(reset.motivationPhoto);
                  setShowEditWhySheet(true);
                }}
                accessibilityLabel="Why I started"
              >
                {reset.motivationPhoto ? (
                  <ExpoImage
                    source={resolveJournalPhotoUri(reset.motivationPhoto)}
                    style={styles.whyStartedThumb}
                    contentFit="cover"
                    transition={150}
                  />
                ) : (
                  <Sprout size={sc(20)} color={Palette.warmApricot} />
                )}
                <View style={styles.whyStartedContent}>
                  <Text style={[styles.whyStartedTitle, { fontSize: fs(14) }]}>Why I started</Text>
                  <Text
                    style={[styles.whyStartedQuote, { fontSize: fs(12.5) }]}
                    numberOfLines={1}
                  >
                    {reset.whyIStarted || (reset.motivationPhoto ? 'Photo saved · Tap to edit reason' : 'Add your reason or photo...')}
                  </Text>
                </View>
                <ChevronRight size={sc(18)} color={Palette.obsidianTextSubtle} />
              </Pressable>

              <MilestoneTrack
                milestones={getMilestonesForTarget(reset.targetDays)}
                currentStreak={reset.cleanStreakDays}
                earnedMilestones={reset.earnedMilestones || []}
                onSelectMilestone={(days, isEarned, daysLeft) => {
                  setMilestoneModalDays(days);
                  setMilestoneModalEarned(isEarned);
                  setMilestoneModalDaysLeft(daysLeft);
                  setShowMilestoneModal(true);
                }}
              />
            </>
          ) : (
            <View style={styles.noActiveGoalCard}>
              <Text style={[styles.noGoalHeading, { fontSize: fs(18) }]}>
                Start a Goal of Letting Go
              </Text>
              <Text style={[styles.noGoalDescription, { fontSize: fs(13) }]}>
                Choose a habit or pattern to gently release, without pressure or guilt.
              </Text>
              <Pressable
                style={styles.startGoalCtaBtn}
                onPress={() => setShowStartGoal(true)}
                accessibilityLabel="Start a Goal"
              >
                <Text style={[styles.startGoalCtaBtnText, { fontSize: fs(14) }]}>
                  Start Goal →
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>

      <Pressable
        style={styles.floatingJarBtn}
        onPress={() => {
          clearUnreadFirefly();
          setShowFireflyJar(true);
        }}
        accessibilityLabel="Firefly Jar"
      >
        <JarIconSvg size={sc(21)} color={Palette.ctaBg} hasDot={hasUnreadFirefly} />
      </Pressable>

      <StartGoalModal
        visible={showStartGoal}
        onClose={() => setShowStartGoal(false)}
        onStart={(behavior, targetDays, whyIStarted, motivationPhoto) => {
          setupReset(behavior, targetDays, whyIStarted, motivationPhoto);
          showLetGoToast('Goal started. One day at a time.');
        }}
      />

      <ThePauseModal
        visible={showPauseModal}
        motivationPhoto={reset.motivationPhoto}
        whyIStarted={reset.whyIStarted}
        onClose={() => setShowPauseModal(false)}
        onUrgeResisted={() => {
          recordUrgeResisted();
        }}
        onLogSlip={() => {
          setShowPauseModal(false);
          setTimeout(() => {
            setShowSlipModal(true);
          }, 350);
        }}
      />

      <SlipReflectionModal
        visible={showSlipModal}
        cleanStreakDays={reset.cleanStreakDays}
        totalCleanDays={reset.totalDays}
        bestStreak={reset.bestStreak}
        motivationPhoto={reset.motivationPhoto}
        whyIStarted={reset.whyIStarted}
        onClose={() => setShowSlipModal(false)}
        onSubmit={(trigger, note) => {
          recordSlip(trigger, note);
          showLetGoToast("Reflection saved. You're starting fresh, and that takes courage.");
        }}
      />

      <MilestoneCelebrationModal
        visible={showMilestoneModal}
        days={milestoneModalDays}
        isEarned={milestoneModalEarned}
        daysLeft={milestoneModalDaysLeft}
        onClose={() => setShowMilestoneModal(false)}
      />

      <GoalDetailsModal
        visible={showGoalDetails}
        reset={reset}
        onClose={() => setShowGoalDetails(false)}
        onUpdateGoal={(updates) => updateReset(updates)}
        onEndGoal={() => {
          updateReset({ active: false });
          setShowGoalDetails(false);
          showLetGoToast('Goal cleared. You can start fresh anytime.');
        }}
      />

      <FireflyJarModal
        visible={showFireflyJar}
        onClose={() => setShowFireflyJar(false)}
        fireflies={fireflies}
        onReleaseAll={() => {
          releaseAllFireflies();
          showLetGoToast('All memories released into the night sky.');
        }}
      />

      <PullableBottomSheet
        visible={showEditWhySheet}
        onClose={() => setShowEditWhySheet(false)}
        avoidKeyboard
      >
        <Text style={[styles.sheetHeading, { fontSize: fs(18) }]}>Why I Started</Text>
        <TextInput
          style={[styles.sheetTitleInput, { fontSize: fs(15), minHeight: 80, marginBottom: 14 }]}
          placeholder="Why does letting go matter to you?..."
          placeholderTextColor={Palette.obsidianTextSubtle}
          value={editWhyText}
          onChangeText={setEditWhyText}
          multiline
        />

        <MotivationPhotoField
          photo={editWhyPhoto}
          onChange={setEditWhyPhoto}
        />

        <Pressable
          style={[
            styles.primarySaveButton,
            !editWhyText.trim() && !editWhyPhoto && editWhyPhoto === reset.motivationPhoto
              ? styles.primarySaveButtonDisabled
              : null
          ]}
          onPress={() => {
            updateReset({
              whyIStarted: editWhyText.trim(),
              motivationPhoto: editWhyPhoto
            });
            setShowEditWhySheet(false);
          }}
          disabled={!editWhyText.trim() && !editWhyPhoto && editWhyPhoto === reset.motivationPhoto}
        >
          <Text style={[styles.primarySaveButtonText, { fontSize: fs(14) }]}>Save</Text>
        </Pressable>
      </PullableBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContentContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden'
  },
  scrollArea: {
    flex: 1,
    zIndex: 2
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16
  },
  letGoToastBanner: {
    position: 'absolute',
    top: 10,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(28, 22, 18, 0.96)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.3)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 30
  },
  letGoToastText: {
    ...font('sans', '500'),
    color: '#FAF5EE',
    flex: 1
  },
  fixedLetGoIllustrationWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 1,
    overflow: 'hidden'
  },
  fixedLetGoIllustration: {
    width: '100%',
    height: '100%'
  },
  letGoContainer: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24
  },
  letGoHeroWrap: {
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'visible'
  },
  activeGoalCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 20,
    marginBottom: 14
  },
  activeGoalTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  activeGoalBehaviorTitle: {
    ...font('serif', '400'),
    color: Palette.obsidianText
  },
  activeGoalStreakNum: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    textAlign: 'center',
    marginTop: 14
  },
  activeGoalStreakSub: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    marginTop: 2
  },
  activeGoalTotalDaysText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextSubtle,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16
  },
  activeGoalProgressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#27201A',
    overflow: 'hidden'
  },
  activeGoalProgressBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Palette.warmApricot
  },
  activeGoalProgressLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8
  },
  activeGoalProgressLeft: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted
  },
  activeGoalProgressRight: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted
  },
  primaryUrgeCta: {
    height: 54,
    borderRadius: 27,
    backgroundColor: Palette.ctaBg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6
  },
  primaryUrgeCtaText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  },
  logSlipLink: {
    alignSelf: 'center',
    paddingVertical: 10,
    marginTop: 4
  },
  logSlipLinkText: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textDecorationLine: 'underline'
  },
  whyStartedRow: {
    backgroundColor: Palette.obsidianSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    marginBottom: 18
  },
  whyStartedContent: {
    flex: 1
  },
  whyStartedThumb: {
    width: 38,
    height: 38,
    borderRadius: 10
  },
  whyStartedTitle: {
    ...font('serif', '500'),
    color: Palette.obsidianText
  },
  whyStartedQuote: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    marginTop: 2
  },
  noActiveGoalCard: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 24,
    alignItems: 'center',
    marginTop: 10
  },
  noGoalHeading: {
    ...font('serif', '500'),
    color: Palette.obsidianText,
    textAlign: 'center',
    marginBottom: 8
  },
  noGoalDescription: {
    ...font('sans', '400'),
    color: Palette.obsidianTextMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20
  },
  startGoalCtaBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.ctaBg,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center'
  },
  startGoalCtaBtnText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  },
  floatingJarBtn: {
    position: 'absolute',
    top: 12,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(28, 22, 18, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20
  },
  sheetHeading: {
    ...font('serif', '600'),
    color: Palette.obsidianText,
    marginBottom: 4
  },
  sheetTitleInput: {
    backgroundColor: Palette.obsidianSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.obsidianBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...font('sans', '400'),
    color: Palette.obsidianText,
    marginTop: 8
  },
  primarySaveButton: {
    backgroundColor: Palette.ctaBg,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18
  },
  primarySaveButtonDisabled: {
    opacity: 0.5
  },
  primarySaveButtonText: {
    ...font('sans', '600'),
    color: Palette.ctaText
  }
});
