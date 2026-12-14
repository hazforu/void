import { AppState, Dimensions, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';

import { storage } from '@/services/storage/storageAdapter';
import { getSettings } from '@/constants/SettingsStore';
import { POSTHOG_HOST, POSTHOG_KEY } from '@/constants/AnalyticsConfig';
import { formatLocalDate as dayKey } from '@/utils/date';

const K_ID = '@void_an_id_v1';
const K_META = '@void_an_meta_v1';
const K_QUEUE = '@void_an_queue_v1';

const MAX_QUEUE = 500;
const BATCH = 50;
const SESSION_GAP_MS = 30 * 60 * 1000;

type QueuedEvent = {
  uuid: string;
  event: string;
  timestamp: string;
  properties: Record<string, unknown>;
  force?: boolean;
};
type Meta = {
  installedAt: string;
  openCount: number;
  activeDays: string[];
  lastOpenAt?: string;
};

let queue: QueuedEvent[] = [];
let meta: Meta | null = null;
let installId = '';
let started = false;
let flushing = false;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let lastBackgroundAt = 0;
let deviceInfo: Record<string, unknown> | null = null;

function uuid(): string {
  try {
    if (typeof Crypto.randomUUID === 'function') {
      return Crypto.randomUUID();
    }
  } catch {}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {}
}

const persistQueue = () => writeJson(K_QUEUE, queue);
const persistMeta = () => meta && writeJson(K_META, meta);

function enabled(): boolean {
  return !!POSTHOG_KEY && getSettings().analyticsEnabled === true;
}

function getDevice() {
  if (deviceInfo) return deviceInfo;
  const { width, height } = Dimensions.get('window');
  const shortSide = Math.min(width, height);
  const platformConstants = (Platform as { constants?: Record<string, unknown> }).constants;
  const model =
    typeof platformConstants?.Model === 'string'
      ? platformConstants.Model
      : typeof Constants.deviceName === 'string'
        ? Constants.deviceName
        : undefined;
  const brand = typeof platformConstants?.Brand === 'string' ? platformConstants.Brand : undefined;
  deviceInfo = {
    $os: Platform.OS,
    $os_version: String(Platform.Version),
    $app_version: Constants.expoConfig?.version ?? 'unknown',
    $device_type: Platform.OS === 'web' ? 'web' : shortSide >= 600 ? 'tablet' : 'phone',
    $device_model: model,
    device_brand: brand,
    screen_class: shortSide >= 600 ? 'large' : shortSide >= 400 ? 'medium' : 'small',
    $lib: 'void-app',
    $geoip_disable: true,
  };
  return deviceInfo;
}

function scheduleFlush(delay = 4000) {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flush();
  }, delay);
}

async function flush(): Promise<void> {
  if (flushing || !POSTHOG_KEY || queue.length === 0) return;
  const allowed = enabled();
  const sendable = allowed ? queue : queue.filter((e) => e.force);
  if (sendable.length === 0) return;
  flushing = true;
  try {
    const chunk = sendable.slice(0, BATCH);
    const body = {
      api_key: POSTHOG_KEY,
      batch: chunk.map((e) => ({
        uuid: e.uuid,
        event: e.event,
        distinct_id: installId,
        timestamp: e.timestamp,
        properties: { ...getDevice(), ...e.properties },
      })),
    };
    const res = await fetch(`${POSTHOG_HOST}/batch/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const sent = new Set(chunk.map((e) => e.uuid));
      queue = queue.filter((e) => !sent.has(e.uuid));
      persistQueue();
      flushing = false;
      if (queue.length > 0) scheduleFlush(500);
      return;
    }
    if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
      const dropped = new Set(chunk.map((e) => e.uuid));
      queue = queue.filter((e) => !dropped.has(e.uuid));
      persistQueue();
    }
  } catch {}
  flushing = false;
}

function enqueue(event: string, properties: Record<string, unknown> = {}, force = false) {
  if (!POSTHOG_KEY) return;
  if (!force && !enabled()) return;
  queue.push({
    uuid: uuid(),
    event,
    timestamp: new Date().toISOString(),
    properties: { ...properties },
    force,
  });
  if (queue.length > MAX_QUEUE) queue = queue.slice(queue.length - MAX_QUEUE);
  persistQueue();
  scheduleFlush();
}

export function initAnalytics() {
  if (started) return;
  started = true;

  installId = storage.getItem(K_ID) ?? '';
  if (!installId) {
    installId = uuid();
    try {
      storage.setItem(K_ID, installId);
    } catch {}
  }
  meta = readJson<Meta>(K_META, { installedAt: new Date().toISOString(), openCount: 0, activeDays: [] });
  queue = readJson<QueuedEvent[]>(K_QUEUE, []);
  persistMeta();

  installCrashHandlers();
  recordOpen();
  flush();

  setInterval(() => {
    if (queue.length > 0) flush();
  }, 60_000);

  AppState.addEventListener('change', (state) => {
    if (state === 'background' || state === 'inactive') {
      lastBackgroundAt = Date.now();
      flush();
    } else if (state === 'active') {
      if (lastBackgroundAt && Date.now() - lastBackgroundAt > SESSION_GAP_MS) recordOpen();
      flush();
    }
  });
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.addEventListener('online', () => flush());
  }
}

function recordOpen() {
  if (!meta) return;
  const now = new Date();
  const today = dayKey(now);
  const first = !meta.lastOpenAt;
  const prev = meta.lastOpenAt ? new Date(meta.lastOpenAt) : null;
  const daysSinceInstall = Math.floor((now.getTime() - new Date(meta.installedAt).getTime()) / 86_400_000);
  const daysSinceLast = prev ? Math.floor((now.getTime() - prev.getTime()) / 86_400_000) : null;
  meta.openCount += 1;
  if (!meta.activeDays.includes(today)) meta.activeDays = [...meta.activeDays, today].slice(-400);
  meta.lastOpenAt = now.toISOString();
  persistMeta();
  enqueue('app_opened', {
    first_open: first,
    open_count: meta.openCount,
    days_since_install: daysSinceInstall,
    days_since_last_open: daysSinceLast,
    active_days_total: meta.activeDays.length,
  });
}

function trackScreen(screen: string) {
  enqueue('screen_viewed', { screen });
}

export function trackPath(pathname: string) {
  const seg = (pathname || '/').split('/').filter(Boolean);
  if (seg[0] === 'topics' && seg[1]) {
    trackTopicOpened(decodeURIComponent(seg[1]).slice(0, 60));
    trackScreen('/topics/[id]');
    return;
  }
  trackScreen(seg.length > 1 ? `/${seg[0]}/[id]` : `/${seg[0] ?? ''}`);
}

export function trackCreated(kind: 'journal' | 'dream' | 'task' | 'habit' | 'let_go_goal') {
  enqueue('item_created', { kind });
}

export function trackCompleted(kind: 'task' | 'habit') {
  enqueue('item_completed', { kind });
}

function trackTopicOpened(topicId: string) {
  enqueue('discover_topic_opened', { topic_id: topicId });
}

export function trackOnboarding(step: number, action: 'viewed' | 'skipped' | 'completed') {
  enqueue(`onboarding_${action}`, { step });
}

export function sendFeedback(input: { category: string; message: string }): void {
  const message = input.message.trim().slice(0, 2000);
  if (!message) return;
  enqueue('feedback_submitted', { category: input.category, message, message_length: message.length }, true);
  flush();
}

export function onAnalyticsToggled(on: boolean) {
  if (!on) {
    queue = queue.filter((e) => e.force);
    persistQueue();
  } else {
    enqueue('analytics_enabled');
    flush();
  }
}

function captureError(error: unknown, handled = true, context?: string) {
  const err = (error ?? {}) as { name?: unknown; message?: unknown; stack?: unknown };
  const type = String(err.name ?? 'Error').slice(0, 80);
  const value = String(err.message ?? error).slice(0, 200);
  const stack =
    typeof err.stack === 'string' ? err.stack.split('\n').slice(0, 8).join('\n').slice(0, 900) : undefined;
  enqueue('$exception', {
    $exception_list: [{ type, value, mechanism: { handled, synthetic: false } }],
    $exception_type: type,
    $exception_message: value,
    stack_top: stack,
    context,
  });
  if (!handled) flush();
}

function installCrashHandlers() {
  try {
    const EU = (
      globalThis as {
        ErrorUtils?: {
          getGlobalHandler?: () => ((e: unknown, isFatal?: boolean) => void) | undefined;
          setGlobalHandler?: (fn: (e: unknown, isFatal?: boolean) => void) => void;
        };
      }
    ).ErrorUtils;
    if (EU?.setGlobalHandler) {
      const prev = EU.getGlobalHandler?.();
      EU.setGlobalHandler((e: unknown, isFatal?: boolean) => {
        try {
          captureError(e, false, isFatal ? 'fatal' : 'js_error');
        } catch {}
        prev?.(e, isFatal);
      });
    }
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('error', (ev) => captureError(ev.error ?? ev.message, false, 'window_error'));
      window.addEventListener('unhandledrejection', (ev) =>
        captureError((ev as PromiseRejectionEvent).reason, false, 'unhandled_rejection')
      );
    }
  } catch {}
}
