export type WebhookPushRecordFilterFieldId =
  | 'webhookPushName'
  | 'webhookPushId'
  | 'webhookPushEndpoint'
  | 'webhookPushMethod'
  | 'webhookPushStatus'
  | 'webhookPushTime';

export const WEBHOOK_PUSH_RECORD_FILTER_FIELD_LABEL_KEYS: Record<
  WebhookPushRecordFilterFieldId,
  string
> = {
  webhookPushName: 'Webhook Name',
  webhookPushId: 'Webhook ID',
  webhookPushEndpoint: 'Webhook endpoint URL label',
  webhookPushMethod: 'Push Method',
  webhookPushStatus: 'Push Status',
  webhookPushTime: 'Last Push Time',
};