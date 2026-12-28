import { ref } from 'vue';
import type { CryptoName } from '@eds/desktop-components';
import type { CurrencyRowPreset } from '@/scenes/tasks/list-field/tasksListFieldCurrencyRowPresets';
import { resolveCryptoNameFromSymbol } from '@/scenes/tasks/list-field/listFieldCryptoResolve';
import {
  resolveSampleAddressForSymbol,
  sideAddressPoolIndex,
} from '@/scenes/tasks/list-field/listFieldCryptoSampleAddresses';
import { formatGroupedNumber, formatUsdFiatFixed2Decimals } from '@/utils/formatGroupedDisplay';
import { EMPTY_DISPLAY } from '@/utils/formatEmptyDisplay';
import type { StellarXrplLedger } from './stellarXrplTypes';
import type { StellarXrplOverlaySession } from './useStellarXrplOverlayFlow';
import { resolveEstablishTrustlineToken } from './resolveEstablishTrustlineToken';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';

export type EstablishTrustlineEntryKind = 'wallet' | 'sub-address';

export type EstablishTrustlinePublishedSnapshot = {
  walletAddress: string;
  walletAlias?: string;
  symbol: string;
  networkLabel: string;
  cryptoName: CryptoName;
  ledger: StellarXrplLedger;
  entryKind: EstablishTrustlineEntryKind;
  tokenIssuerAddress: string;
};

export type EstablishTrustlinePersistedState = {
  nextListRowIndex: number;
  nextSequence: number;
  records: EstablishTrustlinePublishedRecord[];
};

export type EstablishTrustlinePublishedRecord = EstablishTrustlinePublishedSnapshot & {
  /** 列表行 id（动态区间，越大越新）。 */
  listRowIndex: number;
  applicationTime: string;
  signingId: string;
  approvalId: string;
  /** 详情 · 三方业务编号（与 mock 列表同形 TP-YYYYMMDD-NNNNNNN）。 */
  thirdPartyRef: string;
};

function buildTrustlineThirdPartyRef(applicationTime: string, sequence: number): string {
  const datePart = applicationTime.slice(0, 10).replace(/-/g, '');
  return `TP-${datePart}-${String(sequence).padStart(7, '0')}`;
}

/** 驱动协作 DataList 重算行集（勿引 signingStore）。 */
// @state user-data establish-trustline
export const establishTrustlineRecordsRevision = ref(0);

// @state user-data establish-trustline
const recordsByListRowIndex = new Map<number, EstablishTrustlinePublishedRecord>();
// @state user-data establish-trustline
const recordsBySigningId = new Map<string, EstablishTrustlinePublishedRecord>();
// @state user-data establish-trustline
const recordsByApprovalId = new Map<string, EstablishTrustlinePublishedRecord>();

/** 动态行 id 区间（避开 mock 0…n；EgDataList 对负数 id 不稳定）。 */
export const ESTABLISH_TRUSTLINE_LIST_ROW_BASE = 1_000_000;

let nextListRowIndex = ESTABLISH_TRUSTLINE_LIST_ROW_BASE;
let nextSequence = 0;

const TASKS_BUSINESS_SOURCE_SUB_ADDRESS = 'Business Type Source Sub-Address';
const WALLET_SEND_BUSINESS_COMPOSITE = 'Wallet｜Transfer';
const SUB_ADDRESS_SEND_BUSINESS_COMPOSITE = `${TASKS_BUSINESS_SOURCE_SUB_ADDRESS}｜Transfer`;

function touchRecords() {
  establishTrustlineRecordsRevision.value += 1;
  flushUserCreatedDataSync();
}

function resolveEntryKind(rowId: string): EstablishTrustlineEntryKind {
  const id = rowId.toLowerCase();
  if (id.startsWith('wallet-receive:') || id.startsWith('wallet-send-sender:')) {
    return 'wallet';
  }
  if (
    id.includes('sub-address')
    || id.includes('subaddress')
    || id.includes('wallet-address')
    || id.includes('address-list')
  ) {
    return 'sub-address';
  }
  return 'wallet';
}

function resolveTokenIssuerAddress(ledger: StellarXrplLedger, symbol: string): string {
  const slot = sideAddressPoolIndex('to', symbol.length + (ledger === 'stellar' ? 11 : 17));
  return resolveSampleAddressForSymbol(
    symbol,
    slot,
    ledger === 'stellar' ? 'xlm' : 'xrp',
  );
}

function formatApplicationTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function buildSnapshotFromSession(
  session: StellarXrplOverlaySession,
): EstablishTrustlinePublishedSnapshot {
  const token = resolveEstablishTrustlineToken(session.context);
  const symbol = session.context.symbol.trim().toUpperCase() || 'USDT';
  const cryptoName =
    token?.cryptoName
    ?? resolveCryptoNameFromSymbol(symbol)
    ?? ('eds-usdt-tether usd' as CryptoName);

  return {
    walletAddress: session.address.trim(),
    walletAlias: session.alias?.trim() || undefined,
    symbol,
    networkLabel: session.context.networkLabel,
    cryptoName,
    ledger: session.context.ledger,
    entryKind: resolveEntryKind(session.rowId),
    tokenIssuerAddress: resolveTokenIssuerAddress(session.context.ledger, symbol),
  };
}

function indexRecord(record: EstablishTrustlinePublishedRecord) {
  recordsByListRowIndex.set(record.listRowIndex, record);
  recordsBySigningId.set(record.signingId, record);
  recordsByApprovalId.set(record.approvalId, record);
}

/** 每次建立信任成功：新增一条并置于列表最上（负行号更新）。 */
export function prependEstablishTrustlineRecord(
  session: StellarXrplOverlaySession | null | undefined,
): EstablishTrustlinePublishedRecord | null {
  if (!session || session.kind !== 'trustline') return null;

  nextSequence += 1;
  const listRowIndex = nextListRowIndex;
  nextListRowIndex += 1;

  const snapshot = buildSnapshotFromSession(session);
  const signingId = `SIG-T-${String(nextSequence).padStart(6, '0')}`;
  const approvalId = `APR-T-${String(nextSequence).padStart(6, '0')}`;

  const applicationTime = formatApplicationTimestamp(new Date());
  const record: EstablishTrustlinePublishedRecord = {
    ...snapshot,
    listRowIndex,
    applicationTime,
    signingId,
    approvalId,
    thirdPartyRef: buildTrustlineThirdPartyRef(applicationTime, nextSequence),
  };

  indexRecord(record);
  touchRecords();
  return record;
}

export function exportEstablishTrustlinePublishedState(): EstablishTrustlinePersistedState {
  return {
    nextListRowIndex,
    nextSequence,
    records: [...recordsByListRowIndex.values()],
  };
}

export function importEstablishTrustlinePublishedState(state: EstablishTrustlinePersistedState) {
  recordsByListRowIndex.clear();
  recordsBySigningId.clear();
  recordsByApprovalId.clear();
  nextListRowIndex =
    typeof state.nextListRowIndex === 'number' && state.nextListRowIndex >= ESTABLISH_TRUSTLINE_LIST_ROW_BASE
      ? state.nextListRowIndex
      : ESTABLISH_TRUSTLINE_LIST_ROW_BASE;
  nextSequence = typeof state.nextSequence === 'number' && state.nextSequence >= 0
    ? state.nextSequence
    : 0;
  for (const record of state.records ?? []) {
    if (record?.listRowIndex != null) {
      indexRecord(record);
    }
  }
  establishTrustlineRecordsRevision.value += 1;
}

export function clearEstablishTrustlinePublishedRecords(options?: { persist?: boolean }) {
  const persist = options?.persist !== false;
  recordsByListRowIndex.clear();
  recordsBySigningId.clear();
  recordsByApprovalId.clear();
  nextListRowIndex = ESTABLISH_TRUSTLINE_LIST_ROW_BASE;
  nextSequence = 0;
  establishTrustlineRecordsRevision.value += 1;
  if (persist) {
    flushUserCreatedDataSync();
  }
}

export function listEstablishTrustlineListRowIndexes(): number[] {
  return [...recordsByListRowIndex.keys()].sort((a, b) => b - a);
}

export function buildEstablishTrustlineDataListRows(): Record<string, unknown>[] {
  return listEstablishTrustlineListRowIndexes().map((listRowIndex) => ({
    id: listRowIndex,
  }));
}

export function getEstablishTrustlineRecordByListRowIndex(
  rowIndex: number,
): EstablishTrustlinePublishedRecord | null {
  return recordsByListRowIndex.get(rowIndex) ?? null;
}

export function getEstablishTrustlineRecordBySigningId(
  signingId: string,
): EstablishTrustlinePublishedRecord | null {
  return recordsBySigningId.get(signingId) ?? null;
}

export function getEstablishTrustlineRecordByApprovalId(
  approvalId: string,
): EstablishTrustlinePublishedRecord | null {
  return recordsByApprovalId.get(approvalId) ?? null;
}

/** 详情 / 筛选 · 三方业务编号。 */
export function establishTrustlineThirdPartyRefForRow(rowIndex: number): string | null {
  return getEstablishTrustlineRecordByListRowIndex(rowIndex)?.thirdPartyRef ?? null;
}

/** 详情 · 协作单号（建立信任用 SIG-T-*，与待签名 id 一致）。 */
export function establishTrustlineCollaborationNumberForRow(rowIndex: number): string | null {
  return getEstablishTrustlineRecordByListRowIndex(rowIndex)?.signingId ?? null;
}

export function isEstablishTrustlineListRow(rowIndex: number): boolean {
  return getEstablishTrustlineRecordByListRowIndex(rowIndex) != null;
}

function snapshotForRow(rowIndex: number): EstablishTrustlinePublishedSnapshot | null {
  return getEstablishTrustlineRecordByListRowIndex(rowIndex);
}

export function getEstablishTrustlinePublishedSnapshot(
  rowIndex: number,
): EstablishTrustlinePublishedSnapshot | null {
  return snapshotForRow(rowIndex);
}

export function establishTrustlinePublishedApplicationTimeForRow(
  rowIndex: number,
): string | null {
  return getEstablishTrustlineRecordByListRowIndex(rowIndex)?.applicationTime ?? null;
}

export function establishTrustlinePublishedBusinessCompositeKey(rowIndex: number): string {
  const snap = snapshotForRow(rowIndex);
  if (!snap) return WALLET_SEND_BUSINESS_COMPOSITE;
  return snap.entryKind === 'sub-address'
    ? SUB_ADDRESS_SEND_BUSINESS_COMPOSITE
    : WALLET_SEND_BUSINESS_COMPOSITE;
}

export function establishTrustlinePublishedCurrencyPreset(
  rowIndex: number,
): CurrencyRowPreset | null {
  const snap = snapshotForRow(rowIndex);
  if (!snap) return null;
  return {
    symbol: snap.symbol,
    cryptoName: snap.cryptoName,
    showNetwork: true,
    networkLabel: snap.networkLabel,
    addressFamily: snap.ledger === 'stellar' ? 'xlm' : 'xrp',
  };
}

export function establishTrustlinePublishedAmountRowValues(rowIndex: number) {
  const snap = snapshotForRow(rowIndex);
  if (!snap) return null;
  return {
    cryptoSymbol: snap.symbol,
    cryptoValue: formatGroupedNumber(0),
    fiatValue: formatUsdFiatFixed2Decimals('0'),
  };
}

export function establishTrustlinePublishedInitiationEntryDisplay(
  rowIndex: number,
  translate: (key: string) => string,
): string {
  const composite = translate(establishTrustlinePublishedBusinessCompositeKey(rowIndex));
  const fullWidth = composite.indexOf('｜');
  const halfWidth = composite.indexOf('|');
  const separatorIndex =
    fullWidth >= 0 && halfWidth >= 0
      ? Math.min(fullWidth, halfWidth)
      : fullWidth >= 0
        ? fullWidth
        : halfWidth;
  if (separatorIndex < 0) return composite.trim();
  return composite.slice(0, separatorIndex).trim();
}

export function applyEstablishTrustlinePublishedCurrencyCustomize(
  rowIndex: number,
  customize: Record<string, unknown>,
): Record<string, unknown> {
  const snap = snapshotForRow(rowIndex);
  if (!snap) return customize;

  return {
    ...customize,
    symbol: snap.symbol,
    cryptoName: snap.cryptoName,
    showNetwork: true,
    networkLabel: snap.networkLabel,
    fromAddress1: snap.walletAddress,
    fromAlias1: snap.walletAlias ?? '',
    fromAddressCount: '1',
    toAddress1: EMPTY_DISPLAY,
    toAlias1: '',
    toAddressCount: '1',
    fromSideVisible: true,
    toSideVisible: true,
  };
}

/** @deprecated 使用 prependEstablishTrustlineRecord */
export function captureEstablishTrustlinePublishedSession() {
  /* no-op：由 prependEstablishTrustlineRecord 一次完成 */
}

export function clearEstablishTrustlinePublishedSnapshot() {
  clearEstablishTrustlinePublishedRecords();
}