import { WALLET_SEND_LIST_ROW_BASE } from './walletSendPublishedConstants';
import {
  getWalletSendRecordByListRowIndex,
  walletSendRecordsRevision,
} from './walletSendPublishedRecordStore';

export { walletSendRecordsRevision };

export function isWalletSendPublishedRow(rowIndex: number): boolean {
  if (rowIndex < WALLET_SEND_LIST_ROW_BASE) return false;
  return getWalletSendRecordByListRowIndex(rowIndex) != null;
}