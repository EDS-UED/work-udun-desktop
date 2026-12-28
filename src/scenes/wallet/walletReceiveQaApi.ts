import { shallowRef } from 'vue';
import type { StellarXrplAddressContext } from '@/scenes/shared/stellarXrpl/stellarXrplTypes';
import {
  WALLET_SEND_QA_PAIRS,
  type WalletSendQaPairKey,
} from './walletSendQaApi';

/** 与发送 QA 同源币种 / 网络 id。 */
export const WALLET_RECEIVE_QA_PAIRS = WALLET_SEND_QA_PAIRS;

export type WalletReceiveQaScenario = {
  pair?: (typeof WALLET_RECEIVE_QA_PAIRS)[WalletSendQaPairKey];
  currencyId?: string;
  networkId?: string;
  stellarXrplContext?: StellarXrplAddressContext;
  depositAddress?: string;
};

export type WalletReceiveQaApi = {
  resetWalletReceiveQaBaseline: () => void;
  applyScenario: (scenario: WalletReceiveQaScenario) => void;
};

// @state runtime — 宿主注册表
export const walletReceiveQaApiRegistry = shallowRef<WalletReceiveQaApi | null>(null);