import { USER_CREATED_BUCKET_WEBHOOK_DELTA } from '@/utils/appUserCreatedDataBuckets';
import {
  deleteUserCreatedBucket,
  readUserCreatedBucket,
  writeUserCreatedBucket,
} from '@/utils/appUserCreatedDataPersistence';
import { defineUserCreatedDataModule } from '@/utils/userCreatedDataModuleRegistry';
import { AUTO_RULE_INFLOW_WALLET_PICKER_LABELS } from '@/scenes/risk-control/auto-rule/riskControlAutoRuleInflowWalletOptions';
import {
  buildInitialWebhookConfigs,
  buildInitialWebhookPushRecords,
  WEBHOOK_PUSH_MOCK_ROW_COUNT,
  type WebhookConfigRecord,
  type WebhookPushRecord,
} from './webhookMockData';
import { webhookConfigs, webhookPushRecords } from './webhookStore';

function normalizeWebhookConfig(config: WebhookConfigRecord): WebhookConfigRecord {
  const walletCatalogLabel =
    config.walletCatalogLabel?.trim()
    || AUTO_RULE_INFLOW_WALLET_PICKER_LABELS[0]
    || '';
  return { ...config, walletCatalogLabel };
}

function withPushCallbackStream(row: WebhookPushRecord): WebhookPushRecord {
  if (row.pushCallbackStream) return row;
  const numeric = Number.parseInt(row.id.replace(/\D+/g, ''), 10);
  const pushOrdinal = Number.isFinite(numeric) ? numeric - 9000 : 0;
  if (pushOrdinal >= WEBHOOK_PUSH_MOCK_ROW_COUNT) {
    return { ...row, pushCallbackStream: 'history' };
  }
  if (pushOrdinal >= 0 && pushOrdinal < WEBHOOK_PUSH_MOCK_ROW_COUNT) {
    return { ...row, pushCallbackStream: 'error' };
  }
  return { ...row, pushCallbackStream: pushOrdinal % 2 === 0 ? 'error' : 'history' };
}

export type WebhookUserCreatedDelta = {
  removedConfigIds: string[];
  addedConfigs: WebhookConfigRecord[];
  updatedConfigs: WebhookConfigRecord[];
  pushRecordPatches: Record<string, WebhookPushRecord>;
};

function exportWebhookUserDelta(): WebhookUserCreatedDelta | null {
  const baselineConfigs = buildInitialWebhookConfigs();
  const baselineConfigById = new Map(baselineConfigs.map((row) => [row.id, row]));
  const currentConfigIds = new Set(webhookConfigs.value.map((row) => row.id));

  const removedConfigIds = baselineConfigs
    .filter((row) => !currentConfigIds.has(row.id))
    .map((row) => row.id);
  const addedConfigs = webhookConfigs.value.filter((row) => !baselineConfigById.has(row.id));
  const updatedConfigs = webhookConfigs.value.filter((row) => {
    const baseline = baselineConfigById.get(row.id);
    return baseline && JSON.stringify(baseline) !== JSON.stringify(row);
  });

  const baselinePush = buildInitialWebhookPushRecords();
  const baselinePushById = new Map(baselinePush.map((row) => [row.id, row]));
  const pushRecordPatches: Record<string, WebhookPushRecord> = {};
  for (const row of webhookPushRecords.value) {
    const baseline = baselinePushById.get(row.id);
    if (baseline && JSON.stringify(baseline) !== JSON.stringify(row)) {
      pushRecordPatches[row.id] = row;
    }
  }

  if (
    !removedConfigIds.length
    && !addedConfigs.length
    && !updatedConfigs.length
    && !Object.keys(pushRecordPatches).length
  ) {
    return null;
  }

  return {
    removedConfigIds,
    addedConfigs,
    updatedConfigs,
    pushRecordPatches,
  };
}

function applyWebhookUserDelta(delta: WebhookUserCreatedDelta | undefined) {
  const baselineConfigs = buildInitialWebhookConfigs();
  const removed = new Set(delta?.removedConfigIds ?? []);
  let configs = baselineConfigs.filter((row) => !removed.has(row.id));

  for (const updated of delta?.updatedConfigs ?? []) {
    const index = configs.findIndex((row) => row.id === updated.id);
    if (index >= 0) {
      configs.splice(index, 1, normalizeWebhookConfig(updated));
    }
  }

  configs = [
    ...(delta?.addedConfigs ?? []).map(normalizeWebhookConfig),
    ...configs,
  ];
  webhookConfigs.value = configs;

  const baselinePush = buildInitialWebhookPushRecords();
  webhookPushRecords.value = baselinePush.map((row) =>
    withPushCallbackStream(delta?.pushRecordPatches?.[row.id] ?? row),
  );
}

defineUserCreatedDataModule({
  id: 'manage.webhook',
  buckets: [USER_CREATED_BUCKET_WEBHOOK_DELTA],
  hydrate() {
    applyWebhookUserDelta(
      readUserCreatedBucket<WebhookUserCreatedDelta>(USER_CREATED_BUCKET_WEBHOOK_DELTA),
    );
  },
  sync() {
    const delta = exportWebhookUserDelta();
    if (!delta) {
      deleteUserCreatedBucket(USER_CREATED_BUCKET_WEBHOOK_DELTA);
      return;
    }
    writeUserCreatedBucket(USER_CREATED_BUCKET_WEBHOOK_DELTA, delta);
  },
  clearInMemory() {
    applyWebhookUserDelta(undefined);
  },
});