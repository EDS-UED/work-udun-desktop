import { AUTO_RULE_INFLOW_WALLET_PICKER_LABELS } from '@/scenes/risk-control/auto-rule/riskControlAutoRuleInflowWalletOptions';
import { EG_DATA_LIST_DEFAULT_ROW_COUNT } from '@/scenes/shared/egDataListMockData';
import { EG_DATA_GRID_DEFAULT_ROW_COUNT } from '@/scenes/shared/egDataListRowCounts';
import { maskDisplayEmail } from '@/utils/maskDisplayEmail';

export type WebhookPushStatus = 'success' | 'failed' | 'ignore';

/** 推送记录种子行数（每路回调流各 {@link EG_DATA_GRID_DEFAULT_ROW_COUNT} 条）。 */
export const WEBHOOK_PUSH_MOCK_ROW_COUNT = EG_DATA_GRID_DEFAULT_ROW_COUNT;

/** Developer 回调分支：异常回调 vs 历史回调（推送记录按流拆分）。 */
export type WebhookPushCallbackStream = 'error' | 'history';

export const WEBHOOK_MOCK_ROW_COUNT = EG_DATA_LIST_DEFAULT_ROW_COUNT;

export type WebhookConfigRecord = {
  id: string;
  name: string;
  eventKey: 'Dangerous transaction';
  /** Wallet 下拉 catalog label（与顶栏 wallet-picker 同源）。 */
  walletCatalogLabel: string;
  creatorName: string;
  creatorEmail: string;
  createdAt: string;
  enabled: boolean;
  endpointUrl: string;
  endpointVerified: boolean;
  secretKey: string;
};

export type WebhookPushRecord = {
  id: string;
  amlEventId: string;
  webhookId: string;
  webhookName: string;
  eventKey: 'Dangerous transaction';
  lastPushAt: string;
  pushStatus: WebhookPushStatus;
  endpointUrl: string;
  pushAttemptCount: number;
  failureReasonKey?: string;
  payloadJson: string;
  manuallyRetried: boolean;
  pushCallbackStream: WebhookPushCallbackStream;
};

const DEMO_PAYLOAD = JSON.stringify(
  {
    event: 'risky_transaction',
    timestamp: 1789528864,
    team_id: 'tm_881920491',
    data: {
      tx_hash: '0xrx2283hk37',
      chain: 'ETH',
      token: 'USDT',
      amount: '50000.00',
      kyt_risk_level: 'High Risk',
      risk_score: 85,
    },
  },
  null,
  2,
);

const WEBHOOK_NAME_POOL = [
  'AML Production Hook',
  'Ember Exchange Alerts',
  'Sandbox Listener',
  'Treasury Guard Webhook',
  'Withdraw Alert Bridge',
  'Compliance Event Relay',
  'Ops Incident Notifier',
] as const;

/** email-display-seed */
const CREATOR_POOL = [
  { name: 'Alex Chen', email: 'alex.chen@udun.com' },
  { name: 'Dana Wu', email: 'dana.wu@udun.com' },
  { name: 'Treasury', email: 'treasury@udun.com' },
  { name: 'Ops Team', email: 'ops@udun.com' },
  { name: 'Ben', email: 'ben@udun.com' },
  { name: 'Chris', email: 'chris@proton.me' },
] as const;


function seededFraction(index: number, salt: number): number {
  const x = Math.sin((index + 1) * 9973 + salt * 7919) * 10000;
  return x - Math.floor(x);
}

function padRecordTime(baseDay: number, hour: number, minute: number, second: number): string {
  const day = String(baseDay).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  const ss = String(second).padStart(2, '0');
  return `2032-10-${day} ${hh}:${mm}:${ss}`;
}

export function maskWebhookCreatorEmail(email: string): string {
  return maskDisplayEmail(email);
}

export function formatWebhookCreatorDisplay(name: string, email: string): string {
  return `${name} (${maskWebhookCreatorEmail(email)})`;
}

function buildWebhookId(index: number): string {
  return `WH-${String(10000 + index).padStart(5, '0')}`;
}

function buildPushId(index: number): string {
  return `PUSH-${String(9000 + index).padStart(4, '0')}`;
}

export function buildInitialWebhookConfigs(): WebhookConfigRecord[] {
  return Array.from({ length: WEBHOOK_MOCK_ROW_COUNT }, (_, index) => {
    const creator = CREATOR_POOL[index % CREATOR_POOL.length]!;
    const name = WEBHOOK_NAME_POOL[index % WEBHOOK_NAME_POOL.length]!;
    const day = 23 - Math.floor(index / 4);
    const hour = 12 - (index % 5);
    const minute = 22 + (index % 38);
    const enabled = index === 0 || index === 2;

    const walletCatalogLabel =
      AUTO_RULE_INFLOW_WALLET_PICKER_LABELS[
        index % AUTO_RULE_INFLOW_WALLET_PICKER_LABELS.length
      ] ?? AUTO_RULE_INFLOW_WALLET_PICKER_LABELS[0]!;

    return {
      id: buildWebhookId(index),
      name: index < 3 ? name : `${name} ${index + 1}`,
      eventKey: 'Dangerous transaction',
      walletCatalogLabel,
      creatorName: creator.name,
      creatorEmail: maskDisplayEmail(creator.email),
      createdAt: padRecordTime(Math.max(1, day), Math.max(0, hour), minute % 60, index % 60),
      enabled,
      endpointUrl: `https://hooks.example.com/aml/${index + 1}`,
      endpointVerified: true,
      secretKey: `whsec_${String(index).padStart(2, '0')}mock${seededFraction(index, 11).toString(36).slice(2, 14)}`,
    };
  });
}

function buildWebhookPushRecord(
  pushCallbackStream: WebhookPushCallbackStream,
  streamIndex: number,
  globalIndex: number,
): WebhookPushRecord {
  const configIndex = streamIndex % WEBHOOK_MOCK_ROW_COUNT;
  const webhookId = buildWebhookId(configIndex);
  const webhookName = WEBHOOK_NAME_POOL[configIndex % WEBHOOK_NAME_POOL.length]!;
  let pushStatus: WebhookPushStatus =
    pushCallbackStream === 'error' ? 'failed' : 'success';
  let failureReasonKey: string | undefined;
  let pushAttemptCount = pushCallbackStream === 'error' ? 4 : 1;

  if (pushCallbackStream === 'error') {
    failureReasonKey =
      streamIndex % 2 === 0
        ? 'Webhook push failed: connection timed out'
        : 'Webhook push failed: HTTP 502 Bad Gateway';
  } else if (pushCallbackStream === 'history' && streamIndex === 0) {
    pushStatus = 'ignore';
    pushAttemptCount = 1;
  }

  const day = 23 - Math.floor(streamIndex / 6);
  const minute = 10 + streamIndex;

  return {
    id: buildPushId(globalIndex),
    amlEventId: `8842-20321023${String(120000 + globalIndex).padStart(6, '0')}`,
    webhookId,
    webhookName: streamIndex < 3 ? webhookName : `${webhookName} ${configIndex + 1}`,
    eventKey: 'Dangerous transaction',
    lastPushAt: padRecordTime(
      Math.max(1, day),
      11 + (streamIndex % 12),
      minute % 60,
      streamIndex % 60,
    ),
    pushStatus,
    endpointUrl: `https://hooks.example.com/aml/${configIndex + 1}`,
    pushAttemptCount,
    failureReasonKey,
    payloadJson: DEMO_PAYLOAD,
    manuallyRetried: false,
    pushCallbackStream,
  };
}

export function buildInitialWebhookPushRecords(): WebhookPushRecord[] {
  const errorStream = Array.from({ length: WEBHOOK_PUSH_MOCK_ROW_COUNT }, (_, streamIndex) =>
    buildWebhookPushRecord('error', streamIndex, streamIndex),
  );
  const historyStream = Array.from({ length: WEBHOOK_PUSH_MOCK_ROW_COUNT }, (_, streamIndex) =>
    buildWebhookPushRecord(
      'history',
      streamIndex,
      WEBHOOK_PUSH_MOCK_ROW_COUNT + streamIndex,
    ),
  );
  return [...errorStream, ...historyStream];
}

export const WEBHOOK_MOCK_TEAM_ID = 'TEAM-8842';

export const WEBHOOK_GOOGLE_VERIFY_MOCK_CODE = '111111';
