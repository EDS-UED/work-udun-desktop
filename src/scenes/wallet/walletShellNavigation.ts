import { ref } from 'vue';
import {
  selectAppShellModule,
  selectAppShellModuleMenuItem,
} from '@/app/appShellMenuNavigation';
import type { StellarXrplAddressContext } from '@/scenes/shared/stellarXrpl/stellarXrplTypes';
import type { WalletAddressCurrencySelection } from './walletAddressCurrencyPickerData';
import type { WalletSendInitiationModule } from './walletSendInitiationModule';
import { WALLET_RECEIVE_MENU_ITEM, WALLET_SEND_MENU_ITEM } from './walletMenuData';

export type { WalletAddressCurrencySelection } from './walletAddressCurrencyPickerData';
export {
  buildWalletSendPrefillFromAddressToolbar,
  buildWalletSendPrefillFromAssetRow,
} from './buildWalletSendPrefill';

export type WalletReceivePrefill = {
  currencyId: string;
  networkId: string;
  /** 自地址列表「接收」带入时与列表行 nonEvm 状态一致。 */
  stellarXrplContext?: StellarXrplAddressContext;
  /** 自地址列表行带入的入账地址（与列表展示一致）。 */
  depositAddress?: string;
  /** WaaS 子地址「接收」等与发送同源，仅作入口标记（接收页预填）。 */
  initiationModule?: WalletSendInitiationModule;
};

// @state runtime — 跨页预填中转
const pendingReceivePrefill = ref<WalletReceivePrefill | null>(null);

export function buildWalletReceivePrefillFromAddressToolbar(
  selection: WalletAddressCurrencySelection,
  options?: {
    stellarXrplContext?: StellarXrplAddressContext;
    depositAddress?: string;
    initiationModule?: WalletSendInitiationModule;
  },
): WalletReceivePrefill {
  const depositAddress = options?.depositAddress?.trim();
  return {
    currencyId: selection.currencyKey,
    networkId: selection.networkKey,
    stellarXrplContext: options?.stellarXrplContext,
    depositAddress: depositAddress || undefined,
    initiationModule:
      options?.initiationModule === 'waas' ? 'waas' : 'wallet',
  };
}

/** 地址列表等 · 更多「接收」→ 侧栏接收页并预选币种 / 网络。 */
export function navigateToWalletReceive(prefill: WalletReceivePrefill) {
  const currencyId = prefill.currencyId.trim();
  const networkId = prefill.networkId.trim();
  const depositAddress = prefill.depositAddress?.trim();
  pendingReceivePrefill.value = {
    currencyId,
    networkId,
    stellarXrplContext: prefill.stellarXrplContext,
    depositAddress: depositAddress || undefined,
    initiationModule: prefill.initiationModule === 'waas' ? 'waas' : 'wallet',
  };
  selectAppShellModule('Wallet');
  selectAppShellModuleMenuItem(WALLET_RECEIVE_MENU_ITEM);
}

export function consumeWalletReceivePrefill(): WalletReceivePrefill | null {
  const snapshot = pendingReceivePrefill.value;
  pendingReceivePrefill.value = null;
  if (!snapshot?.currencyId) return null;
  return snapshot;
}

export type WalletSendPrefill = {
  currencyId: string;
  networkId: string;
  stellarXrplContext?: StellarXrplAddressContext;
  /** 地址列表行「发送」：带出款地址。 */
  senderAddress?: string;
  senderAlias?: string;
  recipientAddress?: string;
  recipientAlias?: string;
  amount?: string;
  initiationModule?: WalletSendInitiationModule;
};

// @state runtime — 跨页预填中转
const pendingSendPrefill = ref<WalletSendPrefill | null>(null);

/** 资产 / 地址列表「发送」→ 侧栏发送页并预选币种 / 网络（及可选发送方）。 */
export function navigateToWalletSend(prefill: WalletSendPrefill) {
  const currencyId = prefill.currencyId.trim();
  const networkId = prefill.networkId.trim();
  if (!currencyId || !networkId) return;

  pendingSendPrefill.value = {
    currencyId,
    networkId,
    stellarXrplContext: prefill.stellarXrplContext,
    senderAddress: prefill.senderAddress?.trim() || undefined,
    senderAlias: prefill.senderAlias?.trim() || undefined,
    recipientAddress: prefill.recipientAddress?.trim() || undefined,
    recipientAlias: prefill.recipientAlias?.trim() || undefined,
    amount: prefill.amount?.trim() || undefined,
    initiationModule: prefill.initiationModule === 'waas' ? 'waas' : 'wallet',
  };
  selectAppShellModule('Wallet');
  selectAppShellModuleMenuItem(WALLET_SEND_MENU_ITEM);
}

export function consumeWalletSendPrefill(): WalletSendPrefill | null {
  const snapshot = pendingSendPrefill.value;
  pendingSendPrefill.value = null;
  if (!snapshot?.currencyId) return null;
  return snapshot;
}