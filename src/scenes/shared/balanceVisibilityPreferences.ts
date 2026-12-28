import { definePersistedState, parseBoolean } from '@/utils/definePersistedState';

/** 钱包 · 资产页余额显隐（眼睛按钮）。 */
export const walletAssetsBalanceVisible = definePersistedState<boolean>({
  id: 'wallet.assets-balance-visible',
  tier: 'preference',
  defaults: () => true,
  parse: parseBoolean,
});

/** 管理 · 概览余额显隐（眼睛按钮）。 */
export const manageOverviewBalanceVisible = definePersistedState<boolean>({
  id: 'manage.overview-balance-visible',
  tier: 'preference',
  defaults: () => true,
  parse: parseBoolean,
});
