import { listWalletAssetDefaultAddressScopeKeys } from '@/scenes/wallet/walletAddressDefaultScopeSeed';

/** WaaS 子地址工具栏各币种+网络 → 默认付款/收款作用域 key（与钱包资产页同源）。 */
export function listWaasSubAddressDefaultAddressScopeKeys(): string[] {
  return listWalletAssetDefaultAddressScopeKeys();
}