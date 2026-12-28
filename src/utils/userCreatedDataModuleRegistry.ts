/**
 * 用户数据 · 模块注册表（本地持久化的唯一登记入口，work.mdc §7.3）。
 * - 多 store 协同的复杂模块：`*UserCreatedPersistence.ts` 调 `defineUserCreatedDataModule`，启动时 glob 发现。
 * - 单一状态（偏好 / 设置 / 简单用户数据）：`definePersistedState` 内部登记。
 * 启动水合后才登记的模块（懒加载 chunk、HMR）立即水合。
 */

export type UserCreatedDataModule = {
  /** 唯一 id（HMR 重复执行时同 id 覆盖）。 */
  id: string;
  /** 本模块独占的 bucket key（`appUserCreatedDataBuckets.ts`）。 */
  buckets: readonly string[];
  /** localStorage → 内存。 */
  hydrate: () => void;
  /** 内存 → localStorage（无用户数据时删 bucket）。 */
  sync: () => void;
  /** 过期 / reset：内存回到种子基线（不写 storage）。 */
  clearInMemory: () => void;
};

// @state runtime — 注册表本身
const modules = new Map<string, UserCreatedDataModule>();
let hydrated = false;

export function defineUserCreatedDataModule(module: UserCreatedDataModule): UserCreatedDataModule {
  modules.set(module.id, module);
  if (hydrated) module.hydrate();
  return module;
}

/** 单模块写回（水合前忽略）。 */
export function syncUserCreatedDataModule(id: string) {
  if (!hydrated) return;
  modules.get(id)?.sync();
}

export function listUserCreatedDataModules(): UserCreatedDataModule[] {
  return [...modules.values()];
}

export function hydrateAllUserCreatedDataModules() {
  for (const module of modules.values()) {
    module.hydrate();
  }
  hydrated = true;
}

/** 用户写入后调用：全部模块刷入 envelope（水合前忽略，防止未水合模块误删 bucket）。 */
export function syncAllUserCreatedDataModules() {
  if (!hydrated) return;
  for (const module of modules.values()) {
    module.sync();
  }
}

export function clearAllUserCreatedDataModulesInMemory() {
  for (const module of modules.values()) {
    module.clearInMemory();
  }
}