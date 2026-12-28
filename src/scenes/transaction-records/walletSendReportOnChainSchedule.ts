import { ref } from 'vue';
import { isWalletSendPublishedRow } from '@/scenes/wallet/walletSendPublishedFlags';
import {
  getWalletSendSigningProcessedAt,
  parseRowIndexFromSigningId,
  resolveWalletSendSigningListStatus,
} from '@/scenes/tasks/signing/signingStore';
import { listWalletSendListRowIndexes } from '@/scenes/wallet/walletSendPublishedRowData';
import { WALLET_SEND_REPORT_ON_CHAIN_DELAY_MS } from './walletSendReportOnChain.constants';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';

export type WalletSendReportOnChainPersistedState = {
  entries: Array<{ listRowIndex: number; visibleAt: number }>;
};

// @state user-data transaction-records.wallet-send-on-chain
export const walletSendReportOnChainRevision = ref(0);

// @state user-data transaction-records.wallet-send-on-chain
const visibleAtByListRowIndex = new Map<number, number>();

// @state runtime — 上链可见延时定时器，刷新后由 visibleAt 重挂
const timersByListRowIndex = new Map<number, ReturnType<typeof setTimeout>>();

function touchWalletSendReportOnChain() {
  walletSendReportOnChainRevision.value += 1;
  flushUserCreatedDataSync();
}

function clearTimer(listRowIndex: number) {
  const timer = timersByListRowIndex.get(listRowIndex);
  if (timer !== undefined) {
    clearTimeout(timer);
    timersByListRowIndex.delete(listRowIndex);
  }
}

function armVisibilityTimer(listRowIndex: number, visibleAt: number) {
  clearTimer(listRowIndex);
  const delayMs = Math.max(0, visibleAt - Date.now());
  if (delayMs <= 0) {
    touchWalletSendReportOnChain();
    return;
  }
  timersByListRowIndex.set(
    listRowIndex,
    setTimeout(() => {
      timersByListRowIndex.delete(listRowIndex);
      touchWalletSendReportOnChain();
    }, delayMs),
  );
}

function scheduleListRowIndex(listRowIndex: number) {
  if (!isWalletSendPublishedRow(listRowIndex)) return;
  const existing = visibleAtByListRowIndex.get(listRowIndex);
  if (existing != null && existing <= Date.now()) return;

  const visibleAt = Date.now() + WALLET_SEND_REPORT_ON_CHAIN_DELAY_MS;
  if (existing != null && existing <= visibleAt) return;

  visibleAtByListRowIndex.set(listRowIndex, visibleAt);
  touchWalletSendReportOnChain();
  armVisibilityTimer(listRowIndex, visibleAt);
}

export function enqueueWalletSendReportAfterSignSuccess(listRowIndex: number) {
  scheduleListRowIndex(listRowIndex);
}

export function enqueueWalletSendReportAfterSignSuccessForSigningId(signingId: string) {
  scheduleListRowIndex(parseRowIndexFromSigningId(signingId));
}

export function enqueueWalletSendReportAfterSignSuccessForSigningIds(signingIds: readonly string[]) {
  for (const id of signingIds) {
    enqueueWalletSendReportAfterSignSuccessForSigningId(id);
  }
}

export function getWalletSendReportOnChainVisibleAt(listRowIndex: number): number | null {
  void walletSendReportOnChainRevision.value;
  const visibleAt = visibleAtByListRowIndex.get(listRowIndex);
  if (visibleAt == null || Date.now() < visibleAt) return null;
  return visibleAt;
}

export function isWalletSendReportOnChainVisible(listRowIndex: number): boolean {
  return getWalletSendReportOnChainVisibleAt(listRowIndex) != null;
}

export function listWalletSendReportOnChainVisibleListRowIndexes(): number[] {
  void walletSendReportOnChainRevision.value;
  const now = Date.now();
  return [...visibleAtByListRowIndex.entries()]
    .filter(([, visibleAt]) => visibleAt <= now)
    .map(([listRowIndex]) => listRowIndex)
    .sort((a, b) => b - a);
}

export function exportWalletSendReportOnChainState(): WalletSendReportOnChainPersistedState {
  return {
    entries: [...visibleAtByListRowIndex.entries()].map(([listRowIndex, visibleAt]) => ({
      listRowIndex,
      visibleAt,
    })),
  };
}

export function importWalletSendReportOnChainState(
  state: WalletSendReportOnChainPersistedState | null | undefined,
) {
  for (const listRowIndex of [...timersByListRowIndex.keys()]) {
    clearTimer(listRowIndex);
  }
  visibleAtByListRowIndex.clear();
  for (const entry of state?.entries ?? []) {
    if (entry?.listRowIndex == null || entry.visibleAt == null) continue;
    if (!isWalletSendPublishedRow(entry.listRowIndex)) continue;
    visibleAtByListRowIndex.set(entry.listRowIndex, entry.visibleAt);
    if (entry.visibleAt > Date.now()) {
      armVisibilityTimer(entry.listRowIndex, entry.visibleAt);
    }
  }
  walletSendReportOnChainRevision.value += 1;
}

export function clearWalletSendReportOnChainState() {
  for (const listRowIndex of [...timersByListRowIndex.keys()]) {
    clearTimer(listRowIndex);
  }
  visibleAtByListRowIndex.clear();
  walletSendReportOnChainRevision.value += 1;
}

/** 刷新 / 水合后：已签名但未写入上链队列的用户发送，按 processedAt + 延时补登记。 */
export function reconcileWalletSendOnChainReportFromSigningState() {
  let changed = false;
  for (const listRowIndex of listWalletSendListRowIndexes()) {
    if (visibleAtByListRowIndex.has(listRowIndex)) continue;
    if (resolveWalletSendSigningListStatus(listRowIndex) !== 'signed') continue;
    const processedAt = getWalletSendSigningProcessedAt(listRowIndex);
    if (processedAt == null) continue;
    const visibleAt = processedAt + WALLET_SEND_REPORT_ON_CHAIN_DELAY_MS;
    visibleAtByListRowIndex.set(listRowIndex, visibleAt);
    if (visibleAt > Date.now()) {
      armVisibilityTimer(listRowIndex, visibleAt);
    }
    changed = true;
  }
  if (changed) {
    touchWalletSendReportOnChain();
  }
}