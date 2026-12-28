import { computed, type WritableComputedRef } from 'vue';
import { definePersistedState } from '@/utils/definePersistedState';

/** 用户在项目设置里改过的值；未出现的字段沿用 demo 种子。 */
export type ProjectSettingsOverrides = {
  enabled?: boolean;
  payoutExternalVerification?: boolean;
  btcAddressFormatId?: string;
  /** 通知项 id → 开关。 */
  notificationEnabled?: Record<string, boolean>;
  /** 收款划转网络 id → 钱包 / 地址。 */
  receivingTransfer?: Record<string, { walletId: string | null; addressId: string | null }>;
};

const overridesByScope = definePersistedState<Record<string, ProjectSettingsOverrides>>({
  id: 'project.settings-overrides',
  tier: 'user-data',
  defaults: () => ({}),
  parse: (raw) =>
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, ProjectSettingsOverrides>)
      : undefined,
});

/** 设置作用域：同一项目在支付引擎 / WaaS 各自独立。 */
export function projectSettingsScope(tabPreset: string, projectName: string) {
  return `${tabPreset}:${projectName}`;
}

export function readProjectSettingsOverrides(scope: string): ProjectSettingsOverrides {
  return overridesByScope.value[scope] ?? {};
}

export function patchProjectSettingsOverrides(scope: string, patch: ProjectSettingsOverrides) {
  const current = readProjectSettingsOverrides(scope);
  overridesByScope.value = {
    ...overridesByScope.value,
    [scope]: {
      ...current,
      ...patch,
      ...(patch.notificationEnabled && {
        notificationEnabled: { ...current.notificationEnabled, ...patch.notificationEnabled },
      }),
      ...(patch.receivingTransfer && {
        receivingTransfer: { ...current.receivingTransfer, ...patch.receivingTransfer },
      }),
    },
  };
}

/** 单个标量字段的 v-model 绑定。 */
export function useProjectSettingsField<K extends 'enabled' | 'payoutExternalVerification' | 'btcAddressFormatId'>(
  scope: () => string,
  key: K,
  fallback: NonNullable<ProjectSettingsOverrides[K]>,
): WritableComputedRef<NonNullable<ProjectSettingsOverrides[K]>> {
  return computed({
    get: () => readProjectSettingsOverrides(scope())[key] ?? fallback,
    set: (value) => patchProjectSettingsOverrides(scope(), { [key]: value }),
  });
}
