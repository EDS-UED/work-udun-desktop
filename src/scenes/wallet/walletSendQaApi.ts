import { shallowRef } from 'vue';

/** Shell Debug QA · 发送页币种 + 网络（与 FILTER_CURRENCY_PRESETS id 对齐）。 */
export const WALLET_SEND_QA_PAIRS = {
  usdtEthereum: { currencyId: '0-usdt', networkId: 'eth-erc20' },
  usdtStellar: { currencyId: '0-usdt', networkId: 'stellar' },
  /** 非 EVM 原生未激活：XLM · Stellar（不与 XRP Ledger 重复建 QA 项）。 */
  xlmStellar: { currencyId: '6-xlm', networkId: 'stellar' },
  btcBitcoin: { currencyId: '19-btc', networkId: 'btc-omni' },
} as const;

export type WalletSendQaPairKey = keyof typeof WALLET_SEND_QA_PAIRS;

export type WalletSendQaScenario = {
  pair?: (typeof WALLET_SEND_QA_PAIRS)[WalletSendQaPairKey];
  currencyId?: string;
  networkId?: string;
  /** 发送方候选列表行下标（Stellar：0 未激活、1 信任线缺失）。 */
  senderRowIndex?: number;
  recipientAddress?: string;
  recipientAlias?: string;
  recipientAliasFromPicker?: boolean;
  recipientShowEndpointStatusTags?: boolean;
  recipientAddressConfirmed?: boolean;
  recipientComposerOpen?: boolean;
  amount?: string;
  openRecipientPicker?: boolean;
};

export type WalletSendQaApi = {
  resetWalletSendQaBaseline: () => void;
  applyScenario: (scenario: WalletSendQaScenario) => void;
};

// @state runtime — 宿主注册表
export const walletSendQaApiRegistry = shallowRef<WalletSendQaApi | null>(null);