/**
 * 用户数据（交互产生的业务数据 + 偏好 / 设置）· 浏览器本地持久化（刷新保留 · 6 小时滑动过期）。
 * 种子数据（mock / 固定演示行）不写入此仓；本文件是业务侧唯一允许触碰 localStorage 的位置。
 */

const STORAGE_KEY = 'work-udun-desktop.user-created-data.v1';
const TTL_MS = 6 * 60 * 60 * 1000;

type PersistedEnvelope = {
  version: 1;
  expiresAt: number;
  buckets: Record<string, unknown>;
};

let envelope: PersistedEnvelope | null = null;
let expiryTimer: ReturnType<typeof setTimeout> | undefined;
// @state runtime — 过期监听
const onExpireListeners = new Set<() => void>();

function emptyEnvelope(): PersistedEnvelope {
  return {
    version: 1,
    expiresAt: Date.now() + TTL_MS,
    buckets: {},
  };
}

function readEnvelopeFromStorage(): PersistedEnvelope | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedEnvelope;
    if (parsed?.version !== 1 || typeof parsed.expiresAt !== 'number') {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (Date.now() > parsed.expiresAt) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (!parsed.buckets || typeof parsed.buckets !== 'object') {
      parsed.buckets = {};
    }
    return parsed;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function writeEnvelopeToStorage() {
  if (typeof localStorage === 'undefined' || !envelope) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
}

function scheduleExpiryTimer() {
  if (expiryTimer !== undefined) {
    clearTimeout(expiryTimer);
    expiryTimer = undefined;
  }
  if (!envelope) return;
  const delay = Math.max(0, envelope.expiresAt - Date.now());
  expiryTimer = setTimeout(() => {
    expiryTimer = undefined;
    purgeExpiredUserCreatedData();
  }, delay);
}

export function purgeExpiredUserCreatedData() {
  envelope = null;
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
  for (const listener of onExpireListeners) {
    listener();
  }
}

export function initAppUserCreatedDataPersistence() {
  envelope = readEnvelopeFromStorage() ?? emptyEnvelope();
  writeEnvelopeToStorage();
  scheduleExpiryTimer();
}

export function onUserCreatedDataExpired(listener: () => void) {
  onExpireListeners.add(listener);
  return () => onExpireListeners.delete(listener);
}

export function readUserCreatedBucket<T>(bucketKey: string): T | undefined {
  if (!envelope) return undefined;
  return envelope.buckets[bucketKey] as T | undefined;
}

export function writeUserCreatedBucket(bucketKey: string, value: unknown) {
  if (!envelope) {
    envelope = emptyEnvelope();
  }
  envelope.buckets[bucketKey] = value;
  envelope.expiresAt = Date.now() + TTL_MS;
  writeEnvelopeToStorage();
  scheduleExpiryTimer();
}

export function deleteUserCreatedBucket(bucketKey: string) {
  if (!envelope) return;
  delete envelope.buckets[bucketKey];
  envelope.expiresAt = Date.now() + TTL_MS;
  writeEnvelopeToStorage();
  scheduleExpiryTimer();
}

export function clearAllUserCreatedBuckets() {
  if (!envelope) {
    envelope = emptyEnvelope();
  } else {
    envelope.buckets = {};
    envelope.expiresAt = Date.now() + TTL_MS;
  }
  writeEnvelopeToStorage();
  scheduleExpiryTimer();
}

/**
 * 迁移 envelope 之前的独立 localStorage key：取第一个存在的原始值，并删除全部旧 key。
 */
export function consumeLegacyLocalStorageValue(keys: readonly string[]): string | undefined {
  if (typeof localStorage === 'undefined') return undefined;
  let value: string | undefined;
  for (const key of keys) {
    const raw = localStorage.getItem(key);
    if (value === undefined && raw !== null) value = raw;
    localStorage.removeItem(key);
  }
  return value;
}

export const USER_CREATED_DATA_TTL_MS = TTL_MS;