export const POSTHOG_KEY: string = process.env.EXPO_PUBLIC_POSTHOG_KEY ?? '';
export const POSTHOG_HOST: string = (
  process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://eu.i.posthog.com'
).replace(/\/$/, '');

export const ANALYTICS_DEFAULT_ENABLED = true;
