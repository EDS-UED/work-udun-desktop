import type { EgFilterFieldDropdownOption, EgFilterFieldStatusOption, TagStatus } from '@eds/desktop-components';
import { resolveDataListFilterOptionId } from '@/scenes/shared/dataListFilterOptionUtils';
import {
  WEBHOOK_PUSH_RECORD_HISTORY_STATUS_KEYS,
  WEBHOOK_PUSH_RECORD_PUSH_METHOD_KEYS,
  WEBHOOK_PUSH_RECORD_STATUS_KEYS,
} from './webhookPushRecordFilterCatalog';
import {
  WEBHOOK_PUSH_RECORD_PUSH_METHOD_NAMESPACE,
  WEBHOOK_PUSH_RECORD_STATUS_NAMESPACE,
} from './webhookPushRecordFilterNamespaces';

const WEBHOOK_PUSH_STATUS_TAG_BY_KEY: Record<
  (typeof WEBHOOK_PUSH_RECORD_STATUS_KEYS)[number],
  TagStatus
> = {
  Failed: 'danger',
  Success: 'success',
  Ignore: 'invalid',
};

export function buildWebhookPushRecordPushMethodFilterOptions(
  translate: (key: string) => string,
): EgFilterFieldDropdownOption[] {
  return WEBHOOK_PUSH_RECORD_PUSH_METHOD_KEYS.map((key) => ({
    id: resolveDataListFilterOptionId(WEBHOOK_PUSH_RECORD_PUSH_METHOD_NAMESPACE, key),
    label: translate(key),
  }));
}

export function buildWebhookPushRecordStatusFilterOptions(
  translate: (key: string) => string,
  options?: { historyOnly?: boolean },
): EgFilterFieldStatusOption[] {
  const keys = options?.historyOnly
    ? WEBHOOK_PUSH_RECORD_HISTORY_STATUS_KEYS
    : WEBHOOK_PUSH_RECORD_STATUS_KEYS;
  return keys.map((key) => ({
    id: resolveDataListFilterOptionId(WEBHOOK_PUSH_RECORD_STATUS_NAMESPACE, key),
    label: translate(key),
    status: WEBHOOK_PUSH_STATUS_TAG_BY_KEY[key],
  }));
}

export function resolveWebhookPushRecordStatusFilterId(
  pushStatus: 'success' | 'failed' | 'ignore' | undefined,
): string {
  const labelKey =
    pushStatus === 'success'
      ? 'Success'
      : pushStatus === 'ignore'
        ? 'Ignore'
        : 'Failed';
  return resolveDataListFilterOptionId(WEBHOOK_PUSH_RECORD_STATUS_NAMESPACE, labelKey);
}

export function resolveWebhookPushRecordPushMethodFilterId(
  triggerMode: 'auto' | 'manual' | undefined,
): string {
  const key = triggerMode === 'manual' ? 'Manual' : 'Auto';
  return resolveDataListFilterOptionId(WEBHOOK_PUSH_RECORD_PUSH_METHOD_NAMESPACE, key);
}