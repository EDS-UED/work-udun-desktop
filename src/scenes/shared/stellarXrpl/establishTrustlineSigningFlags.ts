import {
  clearEstablishTrustlinePublishedRecords,
  ESTABLISH_TRUSTLINE_LIST_ROW_BASE,
  establishTrustlineRecordsRevision,
  getEstablishTrustlineRecordByListRowIndex,
  listEstablishTrustlineListRowIndexes,
} from './establishTrustlinePublishedRowData';

/** 兼容旧订阅：有动态信任线行时为真。 */
export function establishTrustlineSigningRowPublishedActive(): boolean {
  void establishTrustlineRecordsRevision.value;
  return listEstablishTrustlineListRowIndexes().length > 0;
}

export { establishTrustlineRecordsRevision };

export function establishTrustlinePublishedApplicationTime(
  rowIndex: number,
): string | null {
  void establishTrustlineRecordsRevision.value;
  return getEstablishTrustlineRecordByListRowIndex(rowIndex)?.applicationTime ?? null;
}

export function isEstablishTrustlinePublishedRow(rowIndex: number): boolean {
  if (rowIndex < ESTABLISH_TRUSTLINE_LIST_ROW_BASE) return false;
  void establishTrustlineRecordsRevision.value;
  return getEstablishTrustlineRecordByListRowIndex(rowIndex) != null;
}

export function resetEstablishTrustlineSigningFlags() {
  clearEstablishTrustlinePublishedRecords();
}