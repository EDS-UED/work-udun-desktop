import {
  isManageWebhookConfigMenuItem,
  isWebhookPushRecordsMenuItem,
} from '@/scenes/manage/manageMenuData';

/** Manage · Webhook DataList 启用 EgFilter。 */
export function manageWebhookDataListShowsEgFilter(menuItem: string | undefined): boolean {
  const item = menuItem ?? '';
  return isManageWebhookConfigMenuItem(item) || isWebhookPushRecordsMenuItem(item);
}

export function shouldUseWebhookConfigRecordEgFilterSchema(menuItem: string): boolean {
  return isManageWebhookConfigMenuItem(menuItem);
}

export function shouldUseWebhookPushRecordEgFilterSchema(menuItem: string): boolean {
  return isWebhookPushRecordsMenuItem(menuItem);
}
