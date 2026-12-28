import { ref } from 'vue';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';
import {
  buildInitialWebhookConfigs,
  buildInitialWebhookPushRecords,
  type WebhookConfigRecord,
  type WebhookPushRecord,
} from './webhookMockData';

// @state user-data manage.webhook
export const webhookConfigs = ref<WebhookConfigRecord[]>(buildInitialWebhookConfigs());
// @state user-data manage.webhook
export const webhookPushRecords = ref<WebhookPushRecord[]>(buildInitialWebhookPushRecords());

export function findWebhookConfigById(id: string): WebhookConfigRecord | undefined {
  return webhookConfigs.value.find((row) => row.id === id);
}

export function updateWebhookConfigEnabled(id: string, enabled: boolean) {
  const row = findWebhookConfigById(id);
  if (row) row.enabled = enabled;
  flushUserCreatedDataSync();
}

export function removeWebhookConfig(id: string) {
  webhookConfigs.value = webhookConfigs.value.filter((row) => row.id !== id);
  flushUserCreatedDataSync();
}

export function addWebhookConfig(record: WebhookConfigRecord) {
  webhookConfigs.value = [record, ...webhookConfigs.value];
  flushUserCreatedDataSync();
}

export function updateWebhookConfig(record: WebhookConfigRecord) {
  const index = webhookConfigs.value.findIndex((row) => row.id === record.id);
  if (index >= 0) {
    webhookConfigs.value.splice(index, 1, record);
  }
  flushUserCreatedDataSync();
}

export function markPushRecordRetried(id: string) {
  const row = webhookPushRecords.value.find((item) => item.id === id);
  if (!row) return;
  row.manuallyRetried = true;
  row.pushStatus = 'success';
  row.lastPushAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
  row.pushAttemptCount += 1;
  row.failureReasonKey = undefined;
  flushUserCreatedDataSync();
}

export function markPushRecordIgnored(id: string) {
  const row = webhookPushRecords.value.find((item) => item.id === id);
  if (!row) return;
  row.pushStatus = 'ignore';
  row.failureReasonKey = undefined;
  flushUserCreatedDataSync();
}
