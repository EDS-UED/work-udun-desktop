import { watch, type ComputedRef } from 'vue';
import { useWalletAddressDefaultTags } from './useWalletAddressDefaultTags';

/**
 * 钱包 · 地址 / WaaS · 子地址列表：按工具栏币种+网络种子默认付款/收款行。
 * 与 PaymentEngineDataListPage 解耦，避免在巨型页面里直接挂持久化 watch。
 */
export function useAddressListDefaultScopeSeed(options: {
  defaultAddressScopeKey: ComputedRef<string>;
  seedWalletAssetScopes: ComputedRef<boolean>;
  seedWaasSubAddressScopes: ComputedRef<boolean>;
}) {
  const {
    ensureWalletDefaultAddressesSeededForScope,
    ensureWalletDefaultAddressesForAllAssetScopes,
    ensureWaasSubAddressDefaultAddressesForAllScopes,
  } = useWalletAddressDefaultTags();

  watch(
    () =>
      [
        options.seedWalletAssetScopes.value,
        options.seedWaasSubAddressScopes.value,
      ] as const,
    ([wallet, waas]) => {
      if (wallet) ensureWalletDefaultAddressesForAllAssetScopes();
      if (waas) ensureWaasSubAddressDefaultAddressesForAllScopes();
    },
    { immediate: true },
  );

  watch(
    options.defaultAddressScopeKey,
    (scopeKey) => {
      if (!scopeKey.trim()) return;
      ensureWalletDefaultAddressesSeededForScope(scopeKey);
    },
    { immediate: true },
  );
}