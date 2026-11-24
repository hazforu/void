import type { ImageSource } from 'expo-image';

export const HERO: ImageSource = require('@/assets/discover/hero/hero.webp');

export const BANNERS = {
  mind: require('@/assets/discover/banners/mind.webp'),
  people: require('@/assets/discover/banners/people.webp'),
  self: require('@/assets/discover/banners/self.webp'),
  heavier: require('@/assets/discover/banners/heavier.webp')
} as const;

export const THUMBS = {
  phobias: require('@/assets/discover/thumbs/dissociation.webp'),
  sleep: require('@/assets/discover/thumbs/sleep.webp'),
  trauma: require('@/assets/discover/thumbs/phobias.webp'),
  habits: require('@/assets/discover/thumbs/burnout.webp'),
  burnout: require('@/assets/discover/thumbs/burnout.webp'),
  dissociation: require('@/assets/discover/thumbs/dissociation.webp')
} as const;

export const SPRITES = {
  aster: require('@/assets/discover/sprites/aster.webp'),
  butterfly: require('@/assets/discover/sprites/butterfly.webp'),
  dandelion: require('@/assets/discover/sprites/dandelion.webp'),
  fern: require('@/assets/discover/sprites/fern.webp'),
  ivy: require('@/assets/discover/sprites/ivy.webp'),
  pressedFlower: require('@/assets/discover/sprites/pressed-flower.webp')
} as const;

export const TOPICS_ART: Record<string, ImageSource> = {
  'acute-stress-reaction': require('@/assets/discover/topics/acute-stress-reaction.webp'),
  'adhd': require('@/assets/discover/topics/adhd.webp'),
  'adjustment-disorder': require('@/assets/discover/topics/adjustment-disorder.webp'),
  'agoraphobia': require('@/assets/discover/topics/agoraphobia.webp'),
  'anger': require('@/assets/discover/topics/anger.webp'),
  'anxiety': require('@/assets/discover/topics/anxiety.webp'),
  'bdd': require('@/assets/discover/topics/bdd.webp'),
  'body-image': require('@/assets/discover/topics/body-image.webp'),
  'burnout': require('@/assets/discover/topics/burnout.webp'),
  'claustrophobia': require('@/assets/discover/topics/claustrophobia.webp'),
  'complex-ptsd': require('@/assets/discover/topics/complex-ptsd.webp'),
  'decidophobia': require('@/assets/discover/topics/decidophobia.webp'),
  'depression': require('@/assets/discover/topics/depression.webp'),
  'dissociation': require('@/assets/discover/topics/dissociation.webp'),
  'emotional-numbness': require('@/assets/discover/topics/emotional-numbness.webp'),
  'excoriation-disorder': require('@/assets/discover/topics/excoriation-disorder.webp'),
  'fear-of-failure': require('@/assets/discover/topics/fear-of-failure.webp'),
  'fear-of-rejection': require('@/assets/discover/topics/fear-of-rejection.webp'),
  'gambling-disorder': require('@/assets/discover/topics/gambling-disorder.webp'),
  'gaming-disorder': require('@/assets/discover/topics/gaming-disorder.webp'),
  'grief': require('@/assets/discover/topics/grief.webp'),
  'hypersomnia': require('@/assets/discover/topics/sleep-difficulties.webp'),
  'imposter-syndrome': require('@/assets/discover/topics/imposter-syndrome.webp'),
  'insomnia': require('@/assets/discover/topics/insomnia.webp'),
  'intrusive-thoughts': require('@/assets/discover/topics/intrusive-thoughts.webp'),
  'loneliness': require('@/assets/discover/topics/loneliness.webp'),
  'low-self-esteem': require('@/assets/discover/topics/low-self-esteem.webp'),
  'night-terrors': require('@/assets/discover/topics/night-terrors.webp'),
  'ocd': require('@/assets/discover/topics/ocd.webp'),
  'overthinking': require('@/assets/discover/topics/overthinking.webp'),
  'panic-attacks': require('@/assets/discover/topics/panic-attacks.webp'),
  'people-pleasing': require('@/assets/discover/topics/people-pleasing.webp'),
  'procrastination': require('@/assets/discover/topics/procrastination.webp'),
  'ptsd': require('@/assets/discover/topics/ptsd.webp'),
  'schizophrenia': require('@/assets/discover/topics/schizophrenia.webp'),
  'scopophobia': require('@/assets/discover/topics/scopophobia.webp'),
  'sleep-difficulties': require('@/assets/discover/topics/sleep-difficulties.webp'),
  'sleep-paralysis': require('@/assets/discover/topics/sleep-paralysis.webp'),
  'social-anxiety': require('@/assets/discover/topics/social-anxiety.webp'),
  'stress': require('@/assets/discover/topics/stress.webp'),
  'trichotillomania': require('@/assets/discover/topics/trichotillomania.webp')
};

export const ARTICLES = TOPICS_ART;
