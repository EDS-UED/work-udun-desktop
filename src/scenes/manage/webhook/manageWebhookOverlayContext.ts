import { shallowRef, type Ref } from 'vue';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import type { WebhookConfigRecord } from './webhookMockData';

export type ManageWebhookOverlaySurface = {
  verifyOpen: Ref<boolean>;
  onVerified: () => void;
  keyDialogOpen: Ref<boolean>;
  keyDialogRecord: Ref<WebhookConfigRecord | null>;
  keyDialogOneTime: Ref<boolean>;
  onKeyDialogConfirm: () => void;
  pushDetailOpen: Ref<boolean>;
  pushDetailRow: Ref<PaymentEngineRecordRow | null>;
  /** 开发者异常回调详情：底栏可展示忽略 / 重新推送（仅失败行）。 */
  pushDetailAlwaysShowRepush: Ref<boolean>;
  onPushDetailRepush: () => void;
  pushIgnoreConfirmOpen: Ref<boolean>;
  onPushDetailIgnore: () => void;
  onPushIgnoreConfirm: () => void;
  onPushIgnoreCancel: () => void;
  deleteDialogOpen: Ref<boolean>;
  onDeleteConfirm: () => void;
  onDeleteCancel: () => void;
  disableDialogOpen: Ref<boolean>;
  onDisableConfirm: () => void;
  onDisableCancel: () => void;
};

// @state runtime — 宿主注册表
export const manageWebhookOverlayRegistry = shallowRef<ManageWebhookOverlaySurface | null>(
  null,
);

export function registerManageWebhookOverlay(surface: ManageWebhookOverlaySurface | null) {
  manageWebhookOverlayRegistry.value = surface;
}
