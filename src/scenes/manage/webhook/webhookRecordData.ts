import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  isDeveloperErrorCallbackWebhookPushMenuItem,
  isDeveloperHistoryCallbackWebhookPushMenuItem,
  isManageWebhookConfigMenuItem,
  isWebhookPushRecordsMenuItem,
} from '../manageMenuData';
import { formatWebhookCreatorDisplay } from './webhookMockData';
import { webhookConfigs, webhookPushRecords } from './webhookStore';

function configToRow(config: (typeof webhookConfigs.value)[number]): PaymentEngineRecordRow {
  return {
    id: config.id,
    merchantOrderId: config.id,
    status: 'success',
    createdAt: config.createdAt,
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: 'USDT',
    receivedSymbol: 'USDT',
    ruleName: config.name,
    logOperatorName: config.creatorName,
    webhookCreatorEmail: config.creatorEmail,
    webhookCreatorDisplay: formatWebhookCreatorDisplay(
      config.creatorName,
      config.creatorEmail,
    ),
    ruleEnabled: config.enabled,
    callbackUrl: config.endpointUrl,
    webhookEventKey: config.eventKey,
    webhookEndpointVerified: config.endpointVerified,
    webhookSecretKey: config.secretKey,
  };
}

function pushStatusSortWeight(status: string | undefined): number {
  if (status === 'ignore') return -1;
  if (status === 'failed') return 0;
  return 1;
}

function pushToRow(
  record: (typeof webhookPushRecords.value)[number],
  streamIndex: number,
): PaymentEngineRecordRow {
  return {
    id: record.id,
    merchantOrderId: record.id,
    status: 'success',
    createdAt: record.lastPushAt,
    receivedAmount: '0',
    orderAmount: '0',
    orderSymbol: 'USDT',
    receivedSymbol: 'USDT',
    ruleName: record.webhookName,
    callbackUrl: record.endpointUrl,
    webhookId: record.webhookId,
    webhookEventKey: record.eventKey,
    webhookPushStatusKey: record.pushStatus,
    webhookPushFailureReasonKey: record.failureReasonKey,
    webhookPushPayloadJson: record.payloadJson,
    webhookPushAttemptCount: record.pushAttemptCount,
    webhookAmlEventId: record.amlEventId,
    webhookManuallyRetried: record.manuallyRetried,
    ...(record.pushCallbackStream === 'history'
      ? {
          callbackTriggerMode:
            streamIndex % 2 === 0 ? ('auto' as const) : ('manual' as const),
        }
      : {}),
  };
}

export function buildManageWebhookRecordRows(
  menuItem: string,
  _count?: number,
): PaymentEngineRecordRow[] {
  if (isManageWebhookConfigMenuItem(menuItem)) {
    return [...webhookConfigs.value]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(configToRow);
  }

  if (isWebhookPushRecordsMenuItem(menuItem)) {
    let records = [...webhookPushRecords.value];
    if (isDeveloperErrorCallbackWebhookPushMenuItem(menuItem)) {
      records = records.filter((row) => row.pushCallbackStream === 'error');
    } else if (isDeveloperHistoryCallbackWebhookPushMenuItem(menuItem)) {
      records = records.filter((row) => row.pushCallbackStream === 'history');
    }

    return records
      .sort((a, b) => {
        if (!isDeveloperErrorCallbackWebhookPushMenuItem(menuItem)) {
          const weightDiff =
            pushStatusSortWeight(a.pushStatus) - pushStatusSortWeight(b.pushStatus);
          if (weightDiff !== 0) return weightDiff;
        }
        return b.lastPushAt.localeCompare(a.lastPushAt);
      })
      .map((record, index) => pushToRow(record, index));
  }

  return [];
}
