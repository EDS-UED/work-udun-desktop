import type { WalletSendPublishPayload } from './walletSendPublishedRowData';
import {
  resolveWalletSendRecipientDisplayMeta,
  type WalletSendRecipientDisplayMeta,
} from './resolveWalletSendStellarXrpl';
import {
  resolveWalletSendAddressCurrencySelection,
  type WalletSendEndpoint,
} from './walletSendMockData';
import { resolveWalletSendEndpointStellarContext } from './resolveWalletSendStellarXrpl';
import { shouldShowStellarXrplTrustlineMissingTag } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';
import { getWalletSendRecordByListRowIndex } from './walletSendPublishedRowData';

function endpointShowsStellarXrplStatusTag(meta: WalletSendRecipientDisplayMeta): boolean {
  return Boolean(meta.showInactiveTag || meta.showTrustlineMissingTag);
}

/** 发送方 · 未激活 / 未建立资产信任（与发送页内联 Tag 同源）。 */
export function resolveWalletSendSenderEndpointMeta(
  currencyId: string | null,
  networkId: string | null,
  sender: WalletSendEndpoint,
): WalletSendRecipientDisplayMeta {
  if (sender.showInactiveTag || sender.showTrustlineMissingTag) {
    return {
      showInactiveTag: Boolean(sender.showInactiveTag),
      showTrustlineMissingTag: Boolean(sender.showTrustlineMissingTag),
    };
  }

  const selection = resolveWalletSendAddressCurrencySelection(currencyId, networkId);
  const ctx = resolveWalletSendEndpointStellarContext(
    currencyId,
    networkId,
    sender.address,
    sender,
  );
  if (!ctx || !selection) {
    return { showInactiveTag: false, showTrustlineMissingTag: false };
  }

  return {
    showInactiveTag: ctx.activation === 'inactive',
    showTrustlineMissingTag: shouldShowStellarXrplTrustlineMissingTag(
      ctx.trustline === 'missing' ? 'missing' : undefined,
      selection.symbol,
      selection.networkLabel,
    ),
  };
}

/**
 * Stellar / XRPL · 发送方或接收方带未激活 / 未建信任 Tag 时跳过审批，直接进待签名（同建立资产信任）。
 */
export function walletSendPublishSkipsApproval(payload: WalletSendPublishPayload): boolean {
  const senderMeta = resolveWalletSendSenderEndpointMeta(
    payload.currencyId,
    payload.networkId,
    payload.sender,
  );
  if (endpointShowsStellarXrplStatusTag(senderMeta)) {
    return true;
  }
  const recipientMeta = resolveWalletSendRecipientDisplayMeta(
    payload.currencyId,
    payload.networkId,
    payload.recipientAddress,
  );
  return endpointShowsStellarXrplStatusTag(recipientMeta);
}

export function walletSendPublishedRowSkipsApproval(listRowIndex: number): boolean {
  const record = getWalletSendRecordByListRowIndex(listRowIndex);
  if (!record) return false;
  return walletSendPublishSkipsApproval({
    currencyId: record.currencyId,
    networkId: record.networkId,
    sender: {
      id: 'published',
      alias: record.senderAlias,
      address: record.senderAddress,
    },
    recipientAddress: record.recipientAddress,
    amountRaw: record.amountRaw,
  });
}