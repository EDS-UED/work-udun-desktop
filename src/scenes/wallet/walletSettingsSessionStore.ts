import { definePersistedState, parseBoolean } from '@/utils/definePersistedState';

/** 钱包设置 ·「隐藏钱包」开关。 */
export const walletSettingsHideWallet = definePersistedState<boolean>({
  id: 'wallet.settings-hide-wallet',
  tier: 'user-data',
  defaults: () => false,
  parse: parseBoolean,
});
