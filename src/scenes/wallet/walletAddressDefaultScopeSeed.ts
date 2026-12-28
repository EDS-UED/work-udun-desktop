import { buildDemoHexRecordId } from '@/scenes/shared/egDataListMockData';
import { WALLET_ASSETS_LIST_ROWS } from './walletAssetsMockData';
import { resolveWalletAssetScopeKey } from './walletAssetsCurrencyPickerOptions';

/** 地址列表首行 id（与各币种 mock 行 index 0 一致）。 */
export const WALLET_ADDRESS_LIST_DEFAULT_ROW_ID = buildDemoHexRecordId(0, 800);

export function listWalletAssetDefaultAddressScopeKeys(): string[] {
  const scopeKeys: string[] = [];
  for (const row of WALLET_ASSETS_LIST_ROWS) {
    if (row.multichain && row.networks?.length) {
      for (const network of row.networks) {
        const scopeKey = resolveWalletAssetScopeKey(row, network);
        if (scopeKey) scopeKeys.push(scopeKey);
      }
      continue;
    }
    const scopeKey = resolveWalletAssetScopeKey(row);
    if (scopeKey) scopeKeys.push(scopeKey);
  }
  return scopeKeys;
}