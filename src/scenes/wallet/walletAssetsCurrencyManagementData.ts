import { resolveWalletAssetCurrencyId } from './buildWalletAssetsCurrencyFilterOptions';
import type { WalletAssetListRow } from './walletAssetsMockData';

export function buildWalletAssetsCurrencyManagementCommittedValueKeys(
  rows: readonly WalletAssetListRow[],
): string[] {
  return rows.map((row) => resolveWalletAssetCurrencyId(row));
}