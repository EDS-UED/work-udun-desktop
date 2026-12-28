import {
  DEFAULT_FILTER_OPERATORS,
  FILTER_INPUT_PLACEHOLDER,
  FILTER_SELECT_PLACEHOLDER,
  FILTER_TIME_RANGE_PLACEHOLDER,
  type EgFilterField,
  type EgFilterOperator,
} from '@eds/desktop-components';
import {
  isDeveloperErrorCallbackWebhookPushMenuItem,
  isDeveloperHistoryCallbackWebhookPushMenuItem,
  isManageWebhookPushRecordsMenuItem,
} from '@/scenes/manage/manageMenuData';
import { resolveDataListFilterSourceRowCount } from '@/scenes/shared/buildListDerivedFilterOptions';
import { resolvePaymentEngineRecordRowCount } from '@/scenes/payment-engine/paymentEngineOrderRecordData';
import {
  buildWebhookPushRecordPushMethodFilterOptions,
  buildWebhookPushRecordStatusFilterOptions,
} from './buildWebhookPushRecordFilterOptions';
import {
  WEBHOOK_PUSH_RECORD_FILTER_FIELD_LABEL_KEYS,
  type WebhookPushRecordFilterFieldId,
} from './webhookPushRecordFilterFieldLabelKeys';

const DEVELOPER_ERROR_WEBHOOK_PUSH_FILTER_FIELD_IDS: readonly WebhookPushRecordFilterFieldId[] = [
  'webhookPushName',
  'webhookPushId',
  'webhookPushEndpoint',
  'webhookPushTime',
];

const DEVELOPER_HISTORY_WEBHOOK_PUSH_FILTER_FIELD_IDS: readonly WebhookPushRecordFilterFieldId[] = [
  'webhookPushName',
  'webhookPushId',
  'webhookPushEndpoint',
  'webhookPushMethod',
  'webhookPushStatus',
  'webhookPushTime',
];

function filterLabel(
  translate: (key: string) => string,
  fieldId: WebhookPushRecordFilterFieldId,
): string {
  return translate(WEBHOOK_PUSH_RECORD_FILTER_FIELD_LABEL_KEYS[fieldId]);
}

function buildFieldCatalog(
  translate: (key: string) => string,
  options: { historyStatusOnly: boolean },
): Record<WebhookPushRecordFilterFieldId, EgFilterField> {
  return {
    webhookPushName: {
      id: 'webhookPushName',
      label: filterLabel(translate, 'webhookPushName'),
      kind: 'input',
      placeholder: FILTER_INPUT_PLACEHOLDER,
    },
    webhookPushId: {
      id: 'webhookPushId',
      label: filterLabel(translate, 'webhookPushId'),
      kind: 'input',
      placeholder: FILTER_INPUT_PLACEHOLDER,
    },
    webhookPushEndpoint: {
      id: 'webhookPushEndpoint',
      label: filterLabel(translate, 'webhookPushEndpoint'),
      kind: 'input',
      placeholder: FILTER_INPUT_PLACEHOLDER,
    },
    webhookPushMethod: {
      id: 'webhookPushMethod',
      label: filterLabel(translate, 'webhookPushMethod'),
      kind: 'dropdown',
      selectionMode: 'single',
      placeholder: FILTER_SELECT_PLACEHOLDER,
      dropdownOptions: buildWebhookPushRecordPushMethodFilterOptions(translate),
    },
    webhookPushStatus: {
      id: 'webhookPushStatus',
      label: filterLabel(translate, 'webhookPushStatus'),
      kind: 'status',
      selectionMode: 'single',
      placeholder: FILTER_SELECT_PLACEHOLDER,
      statusOptions: buildWebhookPushRecordStatusFilterOptions(translate, {
        historyOnly: options.historyStatusOnly,
      }),
    },
    webhookPushTime: {
      id: 'webhookPushTime',
      label: filterLabel(translate, 'webhookPushTime'),
      kind: 'time-range',
      placeholder: FILTER_TIME_RANGE_PLACEHOLDER,
    },
  };
}

function resolveWebhookPushFilterFieldIds(menuItem: string): readonly WebhookPushRecordFilterFieldId[] {
  if (isDeveloperErrorCallbackWebhookPushMenuItem(menuItem)) {
    return DEVELOPER_ERROR_WEBHOOK_PUSH_FILTER_FIELD_IDS;
  }
  if (
    isDeveloperHistoryCallbackWebhookPushMenuItem(menuItem)
    || isManageWebhookPushRecordsMenuItem(menuItem)
  ) {
    return DEVELOPER_HISTORY_WEBHOOK_PUSH_FILTER_FIELD_IDS;
  }
  return DEVELOPER_HISTORY_WEBHOOK_PUSH_FILTER_FIELD_IDS;
}

export const WEBHOOK_PUSH_RECORD_FILTER_OPERATORS: EgFilterOperator[] =
  DEFAULT_FILTER_OPERATORS;

export function buildWebhookPushRecordFilterFields(
  translate: (key: string) => string,
  rowCount?: number,
  options?: { menuItem?: string },
): EgFilterField[] {
  void resolveDataListFilterSourceRowCount(
    false,
    rowCount ?? resolvePaymentEngineRecordRowCount('Push Records'),
  );
  const menuItem = options?.menuItem ?? '';
  const historyStatusOnly = isDeveloperHistoryCallbackWebhookPushMenuItem(menuItem);
  const catalog = buildFieldCatalog(translate, { historyStatusOnly });
  const fieldIds = resolveWebhookPushFilterFieldIds(menuItem);
  return fieldIds.map((fieldId) => catalog[fieldId]);
}