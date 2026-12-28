import type { DetailItemData, DetailSectionData } from '@eds/desktop-components';
import { applyPaymentEngineDetailItemPolicy } from '@/scenes/payment-engine/applyPaymentEngineDetailItemPolicy';
import { applyEmptyDetailAddressItemPolicy } from '@/scenes/shared/detailEmptyAddressItemPolicy';

const WALLET_TRANSACTION_MEMBER_DEVICE_INFO = {
  deviceType: 'MacOS(v3.6.0)',
  deviceId: 'AXSMJSAXJQ',
  ip: '192.168.2.1',
};

function isWalletTransactionInitiatorItem(item: DetailItemData): boolean {
  return item.key === 'wallet-transaction-record-initiator';
}

function isWalletTransactionReceiverItem(item: DetailItemData): boolean {
  return item.key === 'wallet-transaction-record-receiver';
}

function parsePersonDisplayValue(value: string): { name: string; email?: string } {
  const match = value.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (match) {
    return { name: match[1]!.trim(), email: match[2]!.trim() };
  }
  return { name: value.trim() };
}

function applyWalletTransactionRecordDetailItemPolicy(
  item: DetailItemData,
): DetailItemData {
  if (isWalletTransactionReceiverItem(item)) {
    return applyEmptyDetailAddressItemPolicy(applyPaymentEngineDetailItemPolicy(item));
  }

  const next = applyPaymentEngineDetailItemPolicy(item);

  if (isWalletTransactionInitiatorItem(item)) {
    const { name, email } = parsePersonDisplayValue(String(item.value ?? ''));
    next.value = name;
    if (email) {
      next.valueSecondary = email;
    } else {
      delete next.valueSecondary;
    }
    next.valueType = 'user';
    next.valueSymbolAvatarName = name;
    next.showValueSymbol = true;
    next.valueSymbolKind = 'avatar';
    next.valueDeviceInfo = { ...WALLET_TRANSACTION_MEMBER_DEVICE_INFO };
  }

  return next;
}

export function applyWalletTransactionRecordDetailSectionsPolicy(
  sections: DetailSectionData[],
): DetailSectionData[] {
  return sections.map((section) => ({
    ...section,
    items: section.items.map(applyWalletTransactionRecordDetailItemPolicy),
  }));
}