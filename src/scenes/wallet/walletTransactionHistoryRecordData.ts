import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  applyPaymentTransactionTrustlineDemoRow,
  isPaymentTransactionTrustlineDemoRowIndex,
} from '@/scenes/shared/paymentTransactionTrustlineDemoRow';
import {
  buildWaasStandardRecordRows,
  resolveWaasStandardRecordRowCount,
} from '@/scenes/waas-project/waasStandardRecordData';
import {
  WALLET_TRANSACTION_HISTORY_MENU_ITEM,
  WALLET_TRANSACTION_PROCESSING_MENU_ITEM,
} from './walletTransactionHistoryRecordConfigs';
import { mergeWalletSendTransactionRecordRows } from './walletSendTransactionRecordRows';

function applyWalletTransactionRowPresentation(
  row: PaymentEngineRecordRow,
  rowIndex: number,
): PaymentEngineRecordRow {
  const withDemo = applyPaymentTransactionTrustlineDemoRow(row, rowIndex);
  if (isPaymentTransactionTrustlineDemoRowIndex(rowIndex)) {
    return {
      ...withDemo,
      transactionTypeKey: 'Send',
      transactionTypeRowTagKey: 'Transaction Type Establish Trustline',
    };
  }
  return withDemo;
}

function mapWalletTransactionHistoryRow(
  row: PaymentEngineRecordRow,
  rowIndex: number,
): PaymentEngineRecordRow {
  const base = {
    ...row,
    status: rowIndex === 0 ? 'failed' : 'success',
    transactionTypeKey: rowIndex % 2 === 0 ? 'Send' : 'Receive',
  } satisfies PaymentEngineRecordRow;
  return applyWalletTransactionRowPresentation(base, rowIndex);
}

export function resolveWalletTransactionHistoryRecordRowCount(): number {
  return resolveWaasStandardRecordRowCount('History');
}

export function buildWalletTransactionHistoryRecordRows(
  count = resolveWalletTransactionHistoryRecordRowCount(),
): PaymentEngineRecordRow[] {
  const base = buildWaasStandardRecordRows('History', count).map(mapWalletTransactionHistoryRow);
  return mergeWalletSendTransactionRecordRows(base, 'history', 'wallet');
}

export function isWalletTransactionHistoryMenuItem(menuItem: string): boolean {
  return menuItem === WALLET_TRANSACTION_HISTORY_MENU_ITEM;
}

export function isWalletTransactionProcessingMenuItem(menuItem: string): boolean {
  return menuItem === WALLET_TRANSACTION_PROCESSING_MENU_ITEM;
}

export function resolveWalletTransactionProcessingRecordRowCount(): number {
  return resolveWaasStandardRecordRowCount('Processing');
}

export function buildWalletTransactionProcessingRecordRows(
  count = resolveWalletTransactionProcessingRecordRowCount(),
): PaymentEngineRecordRow[] {
  const base = buildWaasStandardRecordRows('Processing', count).map((row, rowIndex) =>
    applyWalletTransactionRowPresentation(
      {
        ...row,
        transactionTypeKey: rowIndex % 2 === 0 ? 'Send' : 'Receive',
      },
      rowIndex,
    ),
  );
  return mergeWalletSendTransactionRecordRows(base, 'processing', 'wallet');
}

export function isWalletTransactionRecordListMenuItem(menuItem: string): boolean {
  return (
    isWalletTransactionHistoryMenuItem(menuItem)
    || isWalletTransactionProcessingMenuItem(menuItem)
  );
}