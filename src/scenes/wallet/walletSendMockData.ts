import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { shouldShowStellarXrplTrustlineMissingTag } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';
import { buildWalletAddressRecordRows } from './walletAddressRecordData';
import { buildWalletDefaultAddressScopeKey } from './walletAddressCurrencyPickerData';
import {
  resolveWalletAddressShowDefaultPayment,
  resolveWalletAddressShowDefaultPayout,
} from './useWalletAddressDefaultTags';
import type { WalletAddressCurrencySelection } from './walletAddressCurrencyPickerData';
import {
  resolveWalletReceiveCurrencyPreset,
  resolveWalletReceiveNetworkOptions,
} from './walletReceiveMockData';
import {
  convertCryptoAmountToUsdAmount,
  convertUsdAmountToCryptoAmount,
} from './walletCryptoUsdRates';
import { resolveWalletAssetAvailableBalanceForSend } from './buildWalletAssetsCurrencyFilterOptions';

export type WalletSendEndpoint = {
  id: string;
  alias: string;
  address: string;
  showDefaultPayout?: boolean;
  showDefaultPayment?: boolean;
  segwitTagKey?: 'Nested SegWit' | 'Native SegWit';
  showInactiveTag?: boolean;
  showTrustlineMissingTag?: boolean;
};

function mapWalletAddressRowToSendSender(
  row: PaymentEngineRecordRow,
  selection: WalletAddressCurrencySelection,
): WalletSendEndpoint {
  const address = String(row.walletFromAddress ?? '').trim();
  const scopeKey = buildWalletDefaultAddressScopeKey(selection);
  return {
    id: row.id,
    alias: row.walletFromAlias?.trim() ?? '',
    address,
    showDefaultPayout: resolveWalletAddressShowDefaultPayout(
      row.id,
      scopeKey,
      Boolean(row.walletAddressDefaultPayout),
    ),
    showDefaultPayment: resolveWalletAddressShowDefaultPayment(
      row.id,
      scopeKey,
      Boolean(row.walletAddressDefaultPayment),
    ),
    segwitTagKey: row.walletAddressSegwitTagKey,
    showInactiveTag: row.nonEvmActivationStatus === 'inactive',
    showTrustlineMissingTag: shouldShowStellarXrplTrustlineMissingTag(
      row.nonEvmTrustlineStatus,
      row.orderSymbol ?? selection.symbol,
      row.networkLabel ?? selection.networkLabel,
    ),
  };
}

export const WALLET_SEND_DEMO_PAIR_KEY = '0-usdt:eth-erc20';

export function resolveWalletSendAddressCurrencySelection(
  currencyId: string | null,
  networkId: string | null,
): WalletAddressCurrencySelection | null {
  if (!currencyId || !networkId) return null;
  const preset = resolveWalletReceiveCurrencyPreset(currencyId);
  if (!preset) return null;
  const network = resolveWalletReceiveNetworkOptions(currencyId).find(
    (row) => row.id === networkId,
  );
  if (!network) return null;
  return {
    currencyKey: currencyId,
    symbol: preset.label,
    cryptoName: preset.cryptoName,
    networkKey: networkId,
    networkLabel: network.label,
  };
}

export const WALLET_SEND_DEMO_RECIPIENT: WalletSendEndpoint = {
  id: 'recipient-gate',
  alias: 'Gate',
  address: '0x48c4c6ce428f91abc37422e2c91c7bb3fe7aa80a',
};

const WALLET_SEND_AVAILABLE_BY_PAIR: Record<string, string> = {
  [WALLET_SEND_DEMO_PAIR_KEY]: '8570.076',
};

export const WALLET_SEND_DEMO_AMOUNT = '2346.50003';

/** 发送方候选 = 钱包「地址」列表同币种+网络下的子地址行。 */
export function listWalletSendSenderOptions(
  currencyId: string | null,
  networkId: string | null,
): readonly WalletSendEndpoint[] {
  const selection = resolveWalletSendAddressCurrencySelection(currencyId, networkId);
  if (!selection) return [];

  return buildWalletAddressRecordRows(undefined, selection)
    .map((row) => mapWalletAddressRowToSendSender(row, selection))
    .filter((row) => row.address.length > 0);
}

/** 默认发送方 = 地址列表「默认付款」行（与会话内用户指定一致）。 */
export function resolveWalletSendDefaultSenderId(
  currencyId: string | null,
  networkId: string | null,
): string | null {
  const selection = resolveWalletSendAddressCurrencySelection(currencyId, networkId);
  if (!selection) return null;

  const scopeKey = buildWalletDefaultAddressScopeKey(selection);
  const rows = buildWalletAddressRecordRows(undefined, selection);
  for (const row of rows) {
    if (
      resolveWalletAddressShowDefaultPayment(
        row.id,
        scopeKey,
        Boolean(row.walletAddressDefaultPayment),
      )
    ) {
      return row.id;
    }
  }
  return rows[0]?.id ?? null;
}

export function resolveWalletSendSenderOption(
  senderId: string | null,
  options: readonly WalletSendEndpoint[],
): WalletSendEndpoint | null {
  if (!options.length) return null;
  if (!senderId) return options[0] ?? null;
  return options.find((row) => row.id === senderId) ?? options[0] ?? null;
}

/** 发送方 UI：同行兼具默认付款+默认收款时只展示默认付款。 */
export function resolveWalletSendShowDefaultPayoutTag(
  sender: Pick<WalletSendEndpoint, 'showDefaultPayment' | 'showDefaultPayout'>,
): boolean {
  const payment = Boolean(sender.showDefaultPayment);
  const payout = Boolean(sender.showDefaultPayout);
  return payout && !(payment && payout);
}

export function resolveWalletSendPairKey(
  currencyId: string | null,
  networkId: string | null,
): string | null {
  if (!currencyId || !networkId) return null;
  return `${currencyId}:${networkId}`;
}

export function resolveWalletSendAvailableBalance(
  currencyId: string | null,
  networkId: string | null,
): string | null {
  const key = resolveWalletSendPairKey(currencyId, networkId);
  if (!key) return null;
  const pinned = WALLET_SEND_AVAILABLE_BY_PAIR[key];
  if (pinned) return pinned;

  const fromAssets = resolveWalletAssetAvailableBalanceForSend(currencyId, networkId);
  if (fromAssets != null) return fromAssets;

  const preset = resolveWalletReceiveCurrencyPreset(currencyId);
  if (!preset) return null;
  return '0';
}

export function resolveWalletSendFiatUsdApprox(
  amountRaw: string,
  currencyId: string | null,
  _networkId: string | null,
): string | null {
  const preset = resolveWalletReceiveCurrencyPreset(currencyId);
  if (!preset) return null;
  return convertCryptoAmountToUsdAmount(amountRaw, preset.label);
}

export function resolveWalletSendCryptoFromFiatUsd(
  fiatUsdRaw: string,
  currencyId: string | null,
  _networkId: string | null,
): string | null {
  const preset = resolveWalletReceiveCurrencyPreset(currencyId);
  if (!preset) return null;
  return convertUsdAmountToCryptoAmount(fiatUsdRaw, preset.label);
}