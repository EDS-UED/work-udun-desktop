import { resolvePaymentEngineRecordRowCount } from '@/scenes/payment-engine/paymentEngineOrderRecordData';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import { buildRiskControlRecordRows } from '@/scenes/risk-control/riskControlRecordData';
import { matchesEgFilterCurrencyValue } from '@/scenes/shared/applyEgFilterConditions';
import { shouldShowStellarXrplTrustlineMissingTag } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';

/** 接收方地址浮层固定高度（与 Figma 一致）。 */
export const WALLET_SEND_RECIPIENT_PICKER_PANEL_HEIGHT = 360;

export type WalletSendRecipientPickerTabId = 'address-book' | 'internal' | 'recent';

export type WalletSendRecipientPickerTab = {
  id: WalletSendRecipientPickerTabId;
  icon: string;
  labelCatalogKey: string;
};

export type WalletSendRecipientPickerRow = {
  id: string;
  address: string;
  alias?: string;
  trailingLabelCatalogKey?: string;
  showInactiveTag?: boolean;
  showTrustlineMissingTag?: boolean;
};

export type WalletSendRecipientPickerGroup = {
  id: string;
  walletLabel: string;
  rows: readonly WalletSendRecipientPickerRow[];
};

export const WALLET_SEND_RECIPIENT_PICKER_TABS: readonly WalletSendRecipientPickerTab[] = [
  { id: 'address-book', icon: 'eds-address-books', labelCatalogKey: 'Address Book' },
  { id: 'internal', icon: 'eds-team', labelCatalogKey: 'Wallet Send Internal Address' },
  { id: 'recent', icon: 'eds-clocks', labelCatalogKey: 'Wallet Send Recent Transactions' },
];

/**
 * 风控「白名单」同源行，按发送页已选币种 + 网络过滤（与地址簿列表 EgFilter 币种条件一致）。
 */
function normalizeRecipientPickerAddress(address: string): string {
  return address.trim().toLowerCase();
}

export function findWalletSendRecipientAddressBookRow(
  currencyId: string | null,
  networkId: string | null,
  address: string,
): WalletSendRecipientPickerRow | undefined {
  const normalized = normalizeRecipientPickerAddress(address);
  if (!normalized) return undefined;
  return listWalletSendRecipientAddressBookRows(currencyId, networkId).find(
    (row) => normalizeRecipientPickerAddress(row.address) === normalized,
  );
}

export function listWalletSendRecipientAddressBookRows(
  currencyId: string | null,
  networkId: string | null,
  count = resolvePaymentEngineRecordRowCount('Whitelist'),
): readonly WalletSendRecipientPickerRow[] {
  if (!currencyId?.trim() || !networkId?.trim()) return [];
  const currencyFilterValueKey = `${currencyId.trim()}:${networkId.trim()}`;

  return buildRiskControlRecordRows('Whitelist', count)
    .filter((row) =>
      matchesEgFilterCurrencyValue(
        row.currencySymbol ?? row.orderSymbol,
        row.currencyNetwork,
        currencyFilterValueKey,
      ),
    )
    .map((row) => {
      const address = row.walletToAddress?.trim() ?? '';
      const alias = row.walletToAlias?.trim();
      const symbol = row.currencySymbol ?? row.orderSymbol ?? '';
      const networkLabel = row.currencyNetwork ?? row.networkLabel;
      return {
        id: row.id,
        address,
        ...(alias ? { alias } : {}),
        showInactiveTag: row.nonEvmActivationStatus === 'inactive',
        showTrustlineMissingTag: shouldShowStellarXrplTrustlineMissingTag(
          row.nonEvmTrustlineStatus,
          symbol,
          networkLabel,
        ),
      };
    })
    .filter((row) => Boolean(row.address));
}

export function findRiskControlWhitelistRecordByRecipientAddress(
  currencyId: string | null,
  networkId: string | null,
  address: string,
  count = resolvePaymentEngineRecordRowCount('Whitelist'),
): PaymentEngineRecordRow | undefined {
  const normalized = normalizeRecipientPickerAddress(address);
  if (!normalized || !currencyId?.trim() || !networkId?.trim()) return undefined;
  const currencyFilterValueKey = `${currencyId.trim()}:${networkId.trim()}`;

  return buildRiskControlRecordRows('Whitelist', count).find((row) => {
    const rowAddress = row.walletToAddress?.trim();
    if (!rowAddress || normalizeRecipientPickerAddress(rowAddress) !== normalized) {
      return false;
    }
    return matchesEgFilterCurrencyValue(
      row.currencySymbol ?? row.orderSymbol,
      row.currencyNetwork,
      currencyFilterValueKey,
    );
  });
}

export const WALLET_SEND_RECIPIENT_INTERNAL_GROUPS: readonly WalletSendRecipientPickerGroup[] = [
  {
    id: 'doris-se',
    walletLabel: 'Doris Studio SE',
    rows: [
      {
        id: 'se-1',
        address: '0xc8c557506a5240dcec094e614c665ff9ca815b95',
      },
      {
        id: 'se-2',
        address: '0xcd531ae9efcce479654c4926dec5f6209531ca7b',
      },
    ],
  },
  {
    id: 'doris-max',
    walletLabel: 'Doris Studio Max',
    rows: [
      {
        id: 'max-1',
        address: '0x3362c6a98211c167856bcadaff166c8d078fd76d',
      },
      {
        id: 'max-2',
        address: '0xa9d1e08c7793af67e9d92fe308d5697fb81d3e43',
      },
      {
        id: 'max-3',
        address: '0x28c6c06298d514db089934071355e5743bf21d60',
        alias: 'Mr. Wang',
      },
      {
        id: 'max-4',
        address: '0x8633f59e4d72e237be84ffd425dcad154bf00238',
      },
    ],
  },
];

export const WALLET_SEND_RECIPIENT_RECENT_ROWS: readonly WalletSendRecipientPickerRow[] = [
  {
    id: 'recent-1',
    address: '0xcd531ae9efcce479654c4926dec5f6209531ca7b',
    trailingLabelCatalogKey: 'Wallet Send Internal Address',
  },
  {
    id: 'recent-2',
    address: '0xc8c557506a5240dcec094e614c665ff9ca815b95',
  },
  {
    id: 'recent-3',
    address: '0x3362c6a98211c167856bcadaff166c8d078fd76d',
    alias: 'Coinbase.',
  },
];