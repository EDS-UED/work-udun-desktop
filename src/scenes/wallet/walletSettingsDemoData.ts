import type { CryptoName } from '@eds/desktop-components';
import { CURRENCY_ROW_PRESETS } from '@/scenes/tasks/list-field/tasksListFieldCurrencyRowPresets';

export type WalletSettingsMemberChip = {
  id: string;
  avatarName: string;
  displayName: string;
  /** EgAvatar 原色盘 0–19；缺省按 color-seed 映射。 */
  colorIndex?: number;
};

export type WalletSettingsAuthMember = {
  id: string;
  avatarName: string;
  name: string;
  isSelf: boolean;
  emailMasked: string;
  devicesAuthorizedCount: number;
  /** 与成员条头像同色；缺省用 `id`。 */
  colorSeed?: string;
  colorIndex?: number;
};

export const WALLET_SETTINGS_WALLET_NAME = 'MetisDAO Ecosystem';
export const WALLET_SETTINGS_WALLET_NUMBER = '1437117746044928';
export const WALLET_SETTINGS_SIGNING_THRESHOLD = '2/3';

export const WALLET_SETTINGS_MEMBER_CHIPS: readonly WalletSettingsMemberChip[] = [
  { id: 'lc', avatarName: 'LC', displayName: 'Luna Chei...', colorIndex: 1 },
  { id: 'xun', avatarName: '荀彧', displayName: '荀彧' },
  { id: 'garcia', avatarName: 'G', displayName: 'Garcia' },
  { id: 'alex', avatarName: 'A', displayName: 'Alexander' },
];

export const WALLET_SETTINGS_CURRENCY_ICONS: readonly { cryptoName: CryptoName; symbol: string }[] =
  CURRENCY_ROW_PRESETS.slice(0, 4).map((preset) => ({
    cryptoName: preset.cryptoName,
    symbol: preset.symbol,
  }));

export const WALLET_SETTINGS_CURRENCY_OVERFLOW_COUNT = 6;

export const WALLET_SETTINGS_AUTH_MEMBERS: readonly WalletSettingsAuthMember[] = [
  {
    id: 'xun',
    avatarName: '荀彧',
    name: '荀彧',
    isSelf: true,
    emailMasked: 't******g@hotmail.com',
    devicesAuthorizedCount: 2,
  },
  {
    id: 'lc',
    avatarName: 'LC',
    name: 'Luna Chei...',
    isSelf: false,
    emailMasked: 'l******c@gmail.com',
    devicesAuthorizedCount: 5,
    colorIndex: 1,
  },
];