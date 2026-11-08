import React, { useState, useMemo } from 'react';
import { 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  TextInput, 
  Pressable, 
  Modal 
} from 'react-native';
import { 
  Search, 
  ShieldCheck, 
  Sparkles, 
  X, 
  BookOpen, 
  HeartHandshake, 
  Compass, 
  Lightbulb 
} from 'lucide-react-native';

import Colors, { Palette } from '@/constants/Colors';
import { Typography, Spacing, Radius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

interface Topic {
  id: string;
  category: string;
  title: string;
  shortDesc: string;
  readTime: string;
  whatItIs: string;
  whyItHappens: string;
  gentleNavigations: string[];
}

export default function DiscoverScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);

  const categories = [
    'All',
    'Everyday Mind',
    'Phobias & Fears',
    'Complex Minds',
    'Body & Senses',
  ];

  const topics: Topic[] = [
    {
      id: 'social-anxiety',
      category: 'Everyday Mind',
      title: 'Everyday & Social Anxiety',
      shortDesc: 'Why your heart races in groups, why you replay conversations on the way home, and gentle ways to ground yourself.',
      readTime: '3 min read',
      whatItIs: 'Social anxiety is an evolutionary survival reflex where the brain misinterprets social situations as potential threats to your belonging or safety.',
      whyItHappens: 'In ancient human groups, social exile was dangerous. When perceived judgment is triggered, adrenaline surges, causing rapid heartbeat, dry mouth, and mental replay of words.',
      gentleNavigations: [
        'Notice the spotlight effect: people pay far less attention to our minor awkward moments than our anxious brain imagines.',
        'Focus outward rather than inward: observe three blue things in the room instead of monitoring your internal heartbeat.',
        'Give yourself an intentional exit ramp: knowing you can politely step outside or leave anytime calms the nervous system.',
      ],
    },
    {
      id: 'overthinking',
      category: 'Everyday Mind',
      title: 'Overthinking & Mental Chatter',
      shortDesc: 'Why thoughts get stuck on repeat and how to step off the mental treadmill without fighting your mind.',
      readTime: '3 min read',
      whatItIs: 'Cognitive rumination: the brain re-examining the same scenario or potential problem repeatedly in a misguided effort to feel secure.',
      whyItHappens: 'When the brain lacks a clear resolution or feels vulnerable, it loops back to analyze past errors or anticipate future disasters.',
      gentleNavigations: [
        'Name the loop: quietly acknowledging "my mind is analyzing again" detaches your identity from the thought.',
        'Externalize into a Thought Dump: write the exact worries down on paper to show your brain they are stored safely.',
        'Distinguish between problem-solving and rumination: if there is no actionable step right now, give yourself permission to return to it tomorrow.',
      ],
    },
    {
      id: 'scopophobia',
      category: 'Phobias & Fears',
      title: 'Scopophobia (Fear of Being Stared At)',
      shortDesc: 'The intense discomfort or panic of being perceived, watched, or scrutinized by others.',
      readTime: '4 min read',
      whatItIs: 'Scopophobia is a specific phobic response where being looked at or noticed feels invasive, threatening, or overwhelming.',
      whyItHappens: 'Prolonged direct eye contact in mammalian biology signals dominance or predation. In sensitive nervous systems, gaze triggers an acute autonomic freeze response.',
      gentleNavigations: [
        'Acknowledge the physical sensation without judgment: tension in the shoulders or face is just protective energy discharging.',
        'Use soft gaze grounding: look past people toward neutral, stable objects in the environment like architecture or trees.',
        'Wear comfortable grounding clothing that feels protective and soothing to your sensory comfort.',
      ],
    },
    {
      id: 'decidophobia',
      category: 'Phobias & Fears',
      title: 'Decidophobia (Paralysis Over Decisions)',
      shortDesc: 'The overwhelming fear of making the wrong choice, leading to procrastination or mental freeze.',
      readTime: '3 min read',
      whatItIs: 'An intense fear of decision-making caused by perceived permanence of outcomes and high catastrophic expectations.',
      whyItHappens: 'The brain experiences decision fatigue and treats even trivial choices as irreversible tests of personal adequacy.',
      gentleNavigations: [
        'Embrace two-way doors: most everyday decisions are reversible; very few are permanent.',
        'Use the 2-minute choice rule for minor tasks: pick the first acceptable option rather than seeking optimal perfection.',
        'Remember that choosing nothing is still a choice, usually one that consumes more energy than choosing imperfectly.',
      ],
    },
    {
      id: 'social-battery',
      category: 'Everyday Mind',
      title: 'Social Battery & Cognitive Burnout',
      shortDesc: 'Recognizing depleted energy, setting quiet boundaries, and resting without self-criticism.',
      readTime: '3 min read',
      whatItIs: 'The exhaustion that occurs when interpersonal stimulation, masking, or continuous processing drains nervous system reserves.',
      whyItHappens: 'Interpreting social cues, tone, and body language requires continuous neural processing. When sensory threshold is exceeded, the brain initiates shutdown.',
      gentleNavigations: [
        'Track early warning signs: silence, irritability, slowed response time, or headaches are quiet signals to pause.',
        'Schedule protected solitude: quiet alone time is basic maintenance, not selfish or antisocial.',
        'Practice brief neutral departures: "I am going to recharge for a bit" is complete and requires no apology.',
      ],
    },
    {
      id: 'perfectionism',
      category: 'Everyday Mind',
      title: 'Perfectionism & Fear of Failing',
      shortDesc: 'How the pressure to execute flawlessly holds us back, and embracing "good enough" progress.',
      readTime: '4 min read',
      whatItIs: 'Perfectionism is rarely about high standards; it is a protective shield against shame, criticism, and perceived rejection.',
      whyItHappens: 'Belief that personal worth depends strictly on flawlessness creates impossible standards that inevitably cause paralysis and avoidance.',
      gentleNavigations: [
        'Aim for "B-minus work": intentionally complete a minor task decently rather than exceptionally.',
        'Separate your human value from your output: you are worthy of respect even on unfinished days.',
        'Normalize mistakes as data points rather than character verdicts.',
      ],
    },
    {
      id: 'body-anxiety',
      category: 'Body & Senses',
      title: 'Body Dysmorphic Anxiety & Physical Distrust',
      shortDesc: 'Navigating obsessive distress over physical appearance or sensations through body neutrality.',
      readTime: '4 min read',
      whatItIs: 'Preoccupation with perceived physical flaws or hyper-awareness of internal bodily sensations that causes distress.',
      whyItHappens: 'The visual processing network in the brain can fixate on micro-details while losing context of the holistic picture, amplified by cultural conditioning.',
      gentleNavigations: [
        'Shift toward body neutrality: appreciate your legs for walking and lungs for breathing without demanding aesthetic adoration.',
        'Reduce mirror inspection rituals: limit checking mirrors to purposeful moments rather than scanning for flaws.',
        'Focus on tactile comfort: wear fabrics that feel gentle on the skin regardless of trends.',
      ],
    },
    {
      id: 'schizophrenia-spectrum',
      category: 'Complex Minds',
      title: 'Schizophrenia Spectrum: Honest Understanding',
      shortDesc: 'Demystifying sensory hallucinations, delusions, and cognitive processing without Hollywood stigma.',
      readTime: '5 min read',
      whatItIs: 'A neurodevelopmental condition where sensory perception and meaning-making processes function differently from consensus reality.',
      whyItHappens: 'Dopaminergic salience dysregulation causes the brain to assign profound personal significance or perceptual reality to random internal stimuli.',
      gentleNavigations: [
        'Dismantle media myths: individuals on the spectrum are far more likely to experience vulnerability and distress than cause harm.',
        'Grounding reality checks: trusted companions who can calmly clarify "I do not hear that sound, but I understand you do" provide safety.',
        'Sensory pacing and consistent sleep hygiene are foundational for nervous system stabilization.',
      ],
    },
    {
      id: 'depression-dysthymia',
      category: 'Complex Minds',
      title: 'Depression & Dysthymia: Beyond Sadness',
      shortDesc: 'Understanding chronic low-energy states, emotional numbness, and moving from fixing to holding space.',
      readTime: '4 min read',
      whatItIs: 'A neurochemical state characterized by anhedonia (loss of interest), profound physical heaviness, and cognitive slowing.',
      whyItHappens: 'Depression functions biologically like an involuntary hibernation reflex when life demands persistently outpace emotional reserves.',
      gentleNavigations: [
        'Drop the demand for motivation: action comes before motivation; begin with micro-actions like sitting up or drinking water.',
        'Honor the low tide: life operates in cycles, and low energy is not moral weakness.',
        'Communicate gently: "I am having a low-capacity day" sets realistic expectations without self-blame.',
      ],
    },
    {
      id: 'sensory-dissociation',
      category: 'Body & Senses',
      title: 'Sensory Overload & Dissociation',
      shortDesc: 'What happens when your nervous system feels flooded and disconnects to keep you protected.',
      readTime: '4 min read',
      whatItIs: 'A protective psychological coping mechanism where the mind feels detached from physical reality, body, or surroundings.',
      whyItHappens: 'When incoming stimuli or emotional intensity exceeds what the nervous system can process, the mind dims the lights to protect itself.',
      gentleNavigations: [
        'The 5-4-3-2-1 technique: acknowledge 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste.',
        'Temperature shifts: hold an ice cube or splash cool water on your face to stimulate the vagus nerve.',
        'Physical pressure: a firm blanket or pressing feet firmly into the floor reassures the brain that you are grounded in the present.',
      ],
    },
  ];

  const filteredTopics = useMemo(() => {
    return topics.filter((t) => {
      const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
      const matchesSearch = 
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.shortDesc.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <Text style={[styles.mainHeading, { color: theme.text }]}>
          Mental Awareness & Wellbeing
        </Text>
        <Text style={[styles.subHeading, { color: theme.textMuted }]}>
          Understanding your mind, emotions, and everyday human experiences without judgment.
        </Text>
      </View>

      <View style={[styles.ethosCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
        <ShieldCheck size={20} color={Palette.leafGreen} style={{ marginTop: 2 }} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[styles.ethosTitle, { color: theme.text }]}>Educational & Stigma-Free</Text>
          <Text style={[styles.ethosDesc, { color: theme.textMuted }]}>
            These reflections demystify psychological patterns as natural human phenomena rather than personal defects.
          </Text>
        </View>
      </View>

      <View style={[styles.searchBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Search size={18} color={theme.textMuted} />
        <TextInput 
          placeholder="Search anxiety, overthinking, phobias..."
          placeholderTextColor={theme.textMuted}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <X size={16} color={theme.textMuted} />
          </Pressable>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <Pressable 
              key={cat} 
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.catChip, 
                { 
                  backgroundColor: isSelected ? theme.primary : theme.surface, 
                  borderColor: isSelected ? theme.primary : theme.border 
                }
              ]}
            >
              <Text style={[styles.catChipText, { color: isSelected ? '#FFFFFF' : theme.text }]}>
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.topicsGrid}>
        {filteredTopics.map((topic) => (
          <Pressable 
            key={topic.id}
            style={[styles.topicCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => setActiveTopic(topic)}
          >
            <View style={styles.topicTopRow}>
              <View style={[styles.badge, { backgroundColor: theme.surfaceSubtle }]}>
                <Text style={[styles.badgeText, { color: theme.primary }]}>
                  {topic.category.toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.readTimeText, { color: theme.textMuted }]}>
                {topic.readTime}
              </Text>
            </View>

            <Text style={[styles.topicTitle, { color: theme.text }]}>{topic.title}</Text>
            <Text style={[styles.topicDesc, { color: theme.textMuted }]} numberOfLines={3}>
              {topic.shortDesc}
            </Text>

            <View style={styles.cardFooter}>
              <Text style={[styles.readPrompt, { color: theme.primary }]}>Read reflection</Text>
              <Compass size={14} color={theme.primary} />
            </View>
          </Pressable>
        ))}

        {filteredTopics.length === 0 && (
          <View style={styles.emptySearch}>
            <Lightbulb size={32} color={theme.textMuted} />
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              No topics matched your search. Try searching for "anxiety", "loop", or "battery".
            </Text>
          </View>
        )}
      </View>

      <Modal
        visible={activeTopic !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveTopic(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalCategory, { color: Palette.sageGreen }]}>
                  {activeTopic?.category.toUpperCase()} • {activeTopic?.readTime}
                </Text>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {activeTopic?.title}
                </Text>
              </View>
              <Pressable 
                onPress={() => setActiveTopic(null)}
                style={[styles.closeCircle, { backgroundColor: theme.surfaceSubtle }]}
              >
                <X size={20} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView 
              style={styles.modalScroll}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: Spacing.xxl }}
            >
              <View style={styles.articleSection}>
                <View style={styles.sectionLabelRow}>
                  <BookOpen size={16} color={theme.primary} />
                  <Text style={[styles.sectionHeading, { color: theme.text }]}>What this experience is</Text>
                </View>
                <Text style={[styles.articleParagraph, { color: theme.text }]}>
                  {activeTopic?.whatItIs}
                </Text>
              </View>

              <View style={styles.articleSection}>
                <View style={styles.sectionLabelRow}>
                  <Sparkles size={16} color={Palette.sunGold} />
                  <Text style={[styles.sectionHeading, { color: theme.text }]}>Why your mind and body do this</Text>
                </View>
                <Text style={[styles.articleParagraph, { color: theme.text }]}>
                  {activeTopic?.whyItHappens}
                </Text>
              </View>

              <View style={styles.articleSection}>
                <View style={styles.sectionLabelRow}>
                  <HeartHandshake size={16} color={Palette.dustyRose} />
                  <Text style={[styles.sectionHeading, { color: theme.text }]}>Gentle ways to navigate it</Text>
                </View>
                {activeTopic?.gentleNavigations.map((step, idx) => (
                  <View key={idx} style={styles.bulletRow}>
                    <View style={[styles.bulletDot, { backgroundColor: Palette.sageGreen }]} />
                    <Text style={[styles.bulletText, { color: theme.text }]}>{step}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.base,
    paddingBottom: Spacing.huge,
  },
  headerBlock: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  mainHeading: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.xl,
    fontWeight: '700',
    lineHeight: 30,
  },
  subHeading: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    marginTop: 4,
    lineHeight: 20,
  },
  ethosCard: {
    flexDirection: 'row',
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.base,
    alignItems: 'flex-start',
  },
  ethosTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  ethosDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    paddingVertical: 6,
  },
  catRow: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  catChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    marginRight: Spacing.sm,
  },
  catChipText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  topicsGrid: {
    gap: Spacing.md,
  },
  topicCard: {
    padding: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadows.soft,
  },
  topicTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontFamily: Typography.sans,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  readTimeText: {
    fontFamily: Typography.sans,
    fontSize: 11,
  },
  topicTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.base,
    fontWeight: '600',
    marginBottom: 4,
  },
  topicDesc: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  readPrompt: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.xs,
    fontWeight: '600',
  },
  emptySearch: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyText: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    textAlign: 'center',
    maxWidth: 280,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    height: '85%',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    padding: Spacing.base,
    ...Shadows.gentle,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.06)',
  },
  modalCategory: {
    fontFamily: Typography.sans,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  modalTitle: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.lg,
    fontWeight: '700',
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  modalScroll: {
    flex: 1,
  },
  articleSection: {
    marginBottom: Spacing.lg,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.xs,
  },
  sectionHeading: {
    fontFamily: Typography.serif,
    fontSize: Typography.size.sm,
    fontWeight: '600',
  },
  articleParagraph: {
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    lineHeight: 22,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.xs,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: 10,
  },
  bulletText: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: Typography.size.sm,
    lineHeight: 20,
  },
});
