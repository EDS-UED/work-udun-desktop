import { ref } from 'vue';
import {
  shouldOpenStellarXrplReceiveAlert,
  type StellarXrplAddressContext,
} from './stellarXrplTypes';

const MOCK_TRADE_PASSWORD = '111111';

export type StellarXrplOverlayKind = 'receive' | 'trustline' | 'inactiveAlert';

export type StellarXrplOverlaySession = {
  kind: StellarXrplOverlayKind;
  rowId: string;
  address: string;
  alias?: string;
  context: StellarXrplAddressContext;
};

// @state runtime — 进行中流程会话（成功后落 establish-trustline）
const session = ref<StellarXrplOverlaySession | null>(null);
// @state runtime — 弹窗开关
const trustlineTradePasswordVerifyOpen = ref(false);
// @state runtime — 弹窗开关
const trustlineGoogleVerifyOpen = ref(false);
let trustlineVerifySettle: (() => void) | null = null;
/** 交易密码步开始时冻结，避免导航 / 关 Skid 清空 session 后无法落库。 */
let trustlinePublishSession: StellarXrplOverlaySession | null = null;

function openReceive(payload: Omit<StellarXrplOverlaySession, 'kind'>) {
  if (!shouldOpenStellarXrplReceiveAlert(payload.context)) return;
  session.value = { ...payload, kind: 'receive' };
}

function openTrustline(payload: Omit<StellarXrplOverlaySession, 'kind'>) {
  if (payload.context.activation === 'inactive') {
    session.value = { ...payload, kind: 'inactiveAlert' };
    return;
  }
  session.value = { ...payload, kind: 'trustline' };
}

function clearSession() {
  session.value = null;
}

function closeTrustlineVerifyPopups() {
  trustlineTradePasswordVerifyOpen.value = false;
  trustlineGoogleVerifyOpen.value = false;
}

/** Skid 确认后：先交易密码，通过后 Google 验证（矿工费后续接 EgGasFeePopover 时可插在第一步前）。 */
function beginTrustlineVerifyAfterMinerFee(onSettled: () => void) {
  trustlineVerifySettle = onSettled;
  trustlinePublishSession =
    session.value?.kind === 'trustline' ? { ...session.value } : null;
  closeTrustlineVerifyPopups();
  trustlineTradePasswordVerifyOpen.value = true;
}

export function consumeTrustlinePublishSession(): StellarXrplOverlaySession | null {
  const snap = trustlinePublishSession;
  trustlinePublishSession = null;
  return snap;
}

function submitTrustlineTradePassword(code: string): boolean {
  return code.trim() === MOCK_TRADE_PASSWORD;
}

function onTrustlineTradePasswordClosed(accepted: boolean) {
  trustlineTradePasswordVerifyOpen.value = false;
  if (!accepted) {
    trustlineVerifySettle = null;
    return;
  }
  trustlineGoogleVerifyOpen.value = true;
}

async function onTrustlineGoogleVerifyClosed(accepted: boolean) {
  trustlineGoogleVerifyOpen.value = false;
  if (!accepted) {
    trustlineVerifySettle = null;
    return;
  }
  const settle = trustlineVerifySettle;
  trustlineVerifySettle = null;
  const { navigateToTasksSigningAfterTrustlineVerify } = await import(
    './establishTrustlineGate'
  );
  await navigateToTasksSigningAfterTrustlineVerify();
  settle?.();
}

export const stellarXrplOverlayFlow = {
  session,
  trustlineTradePasswordVerifyOpen,
  trustlineGoogleVerifyOpen,
  openReceive,
  openTrustline,
  clearSession,
  closeTrustlineVerifyPopups,
  beginTrustlineVerifyAfterMinerFee,
  submitTrustlineTradePassword,
  onTrustlineTradePasswordClosed,
  onTrustlineGoogleVerifyClosed,
};

export function useStellarXrplOverlayFlow() {
  return stellarXrplOverlayFlow;
}