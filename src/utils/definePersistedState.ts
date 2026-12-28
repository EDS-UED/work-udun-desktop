import { ref, watch, type Ref } from 'vue';
import {
  consumeLegacyLocalStorageValue,
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from './appUserCreatedDataPersistence';
import { defineUserCreatedDataModule, syncUserCreatedDataModule } from './userCreatedDataModuleRegistry';

/**
 * - `user-data`：用户交互产生 / 修改的业务数据（默认地址、项目设置等）。
 * - `preference`：偏好与视图设置（语言、时区、每页条数、余额显隐、当前项目等）。
 * 两者同在 6h 线上，区分仅用于语义与 bucket 命名。
 */
export type PersistedStateTier = 'user-data' | 'preference';

export type PersistedStateOptions<T> = {
  /** 全局唯一（verify 校验）；模块 id = `${tier}.${id}`。 */
  id: string;
  tier: PersistedStateTier;
  /** 种子默认值；值等于默认时不落盘。 */
  defaults: () => T;
  /** 存储值 → 合法值；返回 `undefined` 视为无效并回退默认。 */
  parse?: (raw: unknown) => T | undefined;
  /** 迁移前的独立 localStorage key（原始字符串交给 `parse`）。 */
  legacyLocalStorageKeys?: readonly string[];
};

export function persistedStateModuleId(tier: PersistedStateTier, id: string) {
  return `${tier}.${id}`;
}

/**
 * 模块级可持久化状态：刷新保留，6h 未写入随 envelope 过期回到默认。
 * 写 `.value` 即自动落盘，调用方无需 flush。
 */
export function definePersistedState<T>(options: PersistedStateOptions<T>): Ref<T> {
  const moduleId = persistedStateModuleId(options.tier, options.id);
  const bucket = `${moduleId}.v1`;
  const parse = options.parse ?? ((raw: unknown) => raw as T);
  const state = ref(options.defaults()) as Ref<T>;
  const defaultsJson = () => JSON.stringify(options.defaults());

  defineUserCreatedDataModule({
    id: moduleId,
    buckets: [bucket],
    hydrate() {
      let raw: unknown = readUserCreatedBucket(bucket);
      if (raw === undefined && options.legacyLocalStorageKeys?.length) {
        raw = consumeLegacyLocalStorageValue(options.legacyLocalStorageKeys);
      }
      state.value = (raw === undefined ? undefined : parse(raw)) ?? options.defaults();
    },
    sync() {
      if (JSON.stringify(state.value) === defaultsJson()) {
        deleteUserCreatedBucket(bucket);
      } else {
        writeUserCreatedBucket(bucket, state.value);
      }
    },
    clearInMemory() {
      state.value = options.defaults();
    },
  });

  watch(state, () => syncUserCreatedDataModule(moduleId), { deep: true, flush: 'sync' });

  return state;
}

/** 常用 parse：限定在枚举值内。 */
export function parseOneOf<T extends string>(values: readonly T[]) {
  return (raw: unknown): T | undefined =>
    typeof raw === 'string' && (values as readonly string[]).includes(raw) ? (raw as T) : undefined;
}

/** 常用 parse：整数索引并钳制到 `[0, max]`（兼容旧版字符串存储）。 */
export function parseIndex(max: number) {
  return (raw: unknown): number | undefined => {
    const n = typeof raw === 'string' ? Number.parseInt(raw, 10) : raw;
    if (typeof n !== 'number' || !Number.isFinite(n)) return undefined;
    return Math.min(Math.max(Math.trunc(n), 0), max);
  };
}

export function parseBoolean(raw: unknown): boolean | undefined {
  if (typeof raw === 'boolean') return raw;
  if (raw === '1' || raw === 'true') return true;
  if (raw === '0' || raw === 'false') return false;
  return undefined;
}

export function parseRecord<V>(parseValue: (raw: unknown) => V | undefined) {
  return (raw: unknown): Record<string, V> | undefined => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
    const out: Record<string, V> = {};
    for (const [key, value] of Object.entries(raw)) {
      const parsed = parseValue(value);
      if (parsed !== undefined) out[key] = parsed;
    }
    return out;
  };
}
