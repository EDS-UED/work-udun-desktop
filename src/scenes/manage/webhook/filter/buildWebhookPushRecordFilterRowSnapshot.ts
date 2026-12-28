import type { EgFilterRowSnapshot } from '@/scenes/shared/applyEgFilterConditions';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  resolveWebhookPushRecordPushMethodFilterId,
  resolveWebhookPushRecordStatusFilterId,
} from './buildWebhookPushRecordFilterOptions';

export function buildWebhookPushRecordFilterRowSnapshot(
  _rowIndex: number,
  row: PaymentEngineRecordRow,
): EgFilterRowSnapshot {
  return {
    webhookPushName: row.ruleName ?? '',
    webhookPushId: row.webhookId ?? '',
    webhookPushEndpoint: row.callbackUrl ?? '',
    webhookPushMethod: resolveWebhookPushRecordPushMethodFilterId(row.callbackTriggerMode),
    webhookPushStatus: resolveWebhookPushRecordStatusFilterId(row.webhookPushStatusKey),
    webhookPushTime: row.createdAt,
  };
}