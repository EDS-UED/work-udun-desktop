<script setup lang="ts">
import { computed, toRef } from 'vue';
import { EgButton, EgDetail, EgDetailPopup } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import DetailToolbarSlot from '@/scenes/tasks/shared/DetailToolbarSlot.vue';
import { usePopupShellLifecycle } from '@/scenes/tasks/shared/usePopupShellLifecycle';
import detailChromeStyles from '@/scenes/tasks/shared/detailPopupChrome.module.css';
import {
  buildWebhookPushDetailSections,
  resolveWebhookPushDetailHeadlineStatus,
  webhookPushDetailShowsRequestContent,
} from './buildWebhookPushDetailSections';
import { isWebhookPushRecordRepushEligible } from './webhookPushRecordRepush';
import WebhookPushRequestContentAppend from './WebhookPushRequestContentAppend.vue';

const props = withDefaults(
  defineProps<{
    open: boolean;
    row: PaymentEngineRecordRow | null;
    /** 开发者异常回调详情：失败行底栏展示忽略 + 重新推送。 */
    alwaysShowRepush?: boolean;
  }>(),
  { alwaysShowRepush: false },
);

const emit = defineEmits<{
  'update:open': [value: boolean];
  repush: [];
  ignore: [];
}>();

const { ui, locale } = useAppI18n();

const { popupMounted, popupOpen, onPopupClosed } = usePopupShellLifecycle({
  open: toRef(props, 'open'),
  onClosed: () => {
    emit('update:open', false);
  },
});

const sections = computed(() => {
  void locale.value;
  if (!props.row) return [];
  return buildWebhookPushDetailSections(props.row, ui);
});

const headline = computed(() => props.row?.ruleName?.trim() ?? '');

const headlineStatus = computed(() => {
  if (!props.row) return null;
  return resolveWebhookPushDetailHeadlineStatus(props.row, ui);
});

/** 底栏操作仅开发者异常回调（alwaysShowRepush）；历史 / 管理推送详情只读。 */
const showRepush = computed(() => {
  if (!props.alwaysShowRepush || !props.row) return false;
  return isWebhookPushRecordRepushEligible(props.row);
});

/** 开发者异常回调详情 · 仅失败推送可忽略。 */
const showIgnore = computed(
  () =>
    props.alwaysShowRepush
    && props.row?.webhookPushStatusKey === 'failed',
);

const showDetailToolbar = computed(() => showRepush.value || showIgnore.value);

const showRequestContent = computed(() =>
  props.row ? webhookPushDetailShowsRequestContent(props.row) : false,
);

const requestContentPayload = computed(() => props.row?.webhookPushPayloadJson?.trim() ?? '');

const detailToolbarPageKey = computed(() => props.row?.id ?? 'webhook-push-detail');

function onDetailClose() {
  popupOpen.value = false;
}

function onRepushClick() {
  emit('repush');
  popupOpen.value = false;
}

function onIgnoreClick() {
  emit('ignore');
  popupOpen.value = false;
}
</script>

<template>
  <EgDetailPopup
    v-if="popupMounted"
    v-model:open="popupOpen"
    @close="onPopupClosed"
  >
    <div :class="detailChromeStyles.detailHost">
      <EgDetail
        v-if="row"
        :toolbar-page-key="detailToolbarPageKey"
        :headline="headline"
        :show-eyebrow="false"
        :show-status-tag="Boolean(headlineStatus)"
        :status-tag="headlineStatus?.label ?? ''"
        status-tag-size="lg"
        :status-tag-status="headlineStatus?.status ?? 'success'"
        :show-tabs="false"
        :sections="sections"
        :show-toolbar="false"
        :value-copy-label="ui('Copy')"
        @close="onDetailClose"
      >
        <template v-if="showRequestContent" #append>
          <WebhookPushRequestContentAppend :payload-json="requestContentPayload" />
        </template>
        <template v-if="showDetailToolbar" #toolbar>
          <DetailToolbarSlot :show-toolbar-nav="false" toolbar-divider-pinned>
            <template #actions>
              <EgButton
                v-if="showIgnore"
                variant="text"
                tone="brand"
                size="md"
                @click="onIgnoreClick"
              >
                {{ ui('Ignore') }}
              </EgButton>
              <EgButton
                v-if="showRepush"
                variant="solid"
                tone="brand"
                size="md"
                @click="onRepushClick"
              >
                {{ ui('Repush') }}
              </EgButton>
            </template>
          </DetailToolbarSlot>
        </template>
      </EgDetail>
    </div>
  </EgDetailPopup>
</template>
