import {
  clearAllUserCreatedBuckets,
  initAppUserCreatedDataPersistence,
  onUserCreatedDataExpired,
} from '@/utils/appUserCreatedDataPersistence';
import {
  clearAllUserCreatedDataModulesInMemory,
  hydrateAllUserCreatedDataModules,
} from '@/utils/userCreatedDataModuleRegistry';

/** 自动发现：任何 `*UserCreatedPersistence.ts` 侧效调用 `defineUserCreatedDataModule` 即登记。 */
import.meta.glob('/src/**/*UserCreatedPersistence.ts', { eager: true });

/** App 启动：读 localStorage → 水合全部模块；6h 过期后内存回到种子基线。 */
export function initUserCreatedDataModules() {
  initAppUserCreatedDataPersistence();
  hydrateAllUserCreatedDataModules();
  onUserCreatedDataExpired(() => {
    clearAllUserCreatedDataModulesInMemory();
  });
}

/** QA / Demo：清空全部用户数据（内存 + localStorage），种子数据不变。 */
export function resetAllUserCreatedData() {
  clearAllUserCreatedDataModulesInMemory();
  clearAllUserCreatedBuckets();
}