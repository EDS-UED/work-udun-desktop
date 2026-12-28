import type { CurrencyRowPreset } from '../list-field/tasksListFieldCurrencyRowPresets';

/** 协作 · Tasks 六类 DataList 共用（1-based 第 7 / 8 条 → 0-based 6 / 7）。 */
/** USDT · XRP Ledger：第 7 条未建立资产信任 / 第 8 条接收方未激活（列表均展示 XRP Ledger 网络 Tag）。 */
export const SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX = 6;
export const SIGNING_USDT_STELLAR_DEMO_ROW_INDEX = 7;
export const SIGNING_XLM_DEMO_ROW_INDEX = 8;
/** XLM · 未激活 + 转账 ≥ 1 XLM（可正常签名）。 */
export const SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX = 9;
export const SIGNING_XRP_DEMO_ROW_INDEX = 10;

const SIGNING_USDT_XRPL_PRESET: CurrencyRowPreset = {
  symbol: 'USDT',
  cryptoName: 'eds-usdt-tether usd',
  showNetwork: true,
  networkLabel: 'XRP Ledger',
  addressFamily: 'xrp',
};

const SIGNING_XLM_PRESET: CurrencyRowPreset = {
  symbol: 'XLM',
  cryptoName: 'eds-xlm-stellar',
  showNetwork: false,
  networkLabel: 'Stellar',
  addressFamily: 'xlm',
};

const SIGNING_XRP_PRESET: CurrencyRowPreset = {
  symbol: 'XRP',
  cryptoName: 'eds-xrp-xrp-ledger',
  showNetwork: false,
  networkLabel: 'XRP Ledger',
  addressFamily: 'xrp',
};

const SIGNING_DEMO_AMOUNT_BY_ROW_INDEX: Partial<Record<number, string>> = {
  [SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX]: '3.0072',
  [SIGNING_USDT_STELLAR_DEMO_ROW_INDEX]: '127339.0021',
  [SIGNING_XLM_DEMO_ROW_INDEX]: '0.5',
  [SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX]: '2',
  [SIGNING_XRP_DEMO_ROW_INDEX]: '3.0072',
};

const SIGNING_DEMO_PRESET_BY_ROW_INDEX: Partial<Record<number, CurrencyRowPreset>> = {
  [SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX]: SIGNING_USDT_XRPL_PRESET,
  [SIGNING_USDT_STELLAR_DEMO_ROW_INDEX]: SIGNING_USDT_XRPL_PRESET,
  [SIGNING_XLM_DEMO_ROW_INDEX]: SIGNING_XLM_PRESET,
  [SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX]: SIGNING_XLM_PRESET,
  [SIGNING_XRP_DEMO_ROW_INDEX]: SIGNING_XRP_PRESET,
};

export function isSigningStellarXrplDemoRow(rowIndex: number): boolean {
  return SIGNING_DEMO_PRESET_BY_ROW_INDEX[rowIndex] != null;
}

export function resolveSigningStellarXrplDemoPreset(
  rowIndex: number,
): CurrencyRowPreset | undefined {
  return SIGNING_DEMO_PRESET_BY_ROW_INDEX[rowIndex];
}

export function resolveSigningStellarXrplDemoAmount(rowIndex: number): string | undefined {
  return SIGNING_DEMO_AMOUNT_BY_ROW_INDEX[rowIndex];
}