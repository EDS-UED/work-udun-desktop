<script setup lang="ts">
import { computed } from 'vue';
import TasksListFieldGeneralStructure from '@/scenes/tasks/list-field/TasksListFieldGeneralStructure.vue';
import { resolveWebhookConfigCreatorAvatarColorSeed } from '@/scenes/manage/webhook/filter/buildWebhookConfigCreatorFilterOptions';
import { formatWebhookCreatorDisplay } from '@/scenes/manage/webhook/webhookMockData';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';

const props = defineProps<{
  row: PaymentEngineRecordRow;
}>();

const customize = computed(() => {
  const name = props.row.logOperatorName?.trim() || 'Alex Chen';
  const email = props.row.webhookCreatorEmail?.trim() || 'a******n@udun.com';
  const display =
    props.row.webhookCreatorDisplay?.trim()
    || formatWebhookCreatorDisplay(name, email);

  return {
    value: name,
    primaryOverflowTooltip: display,
    primaryOverflowCopyValue: email,
    secondaryValue: props.row.createdAt,
    initiatorIconKind: 'avatar',
    lineLayout: 'double',
    tooltipTrigger: 'hover',
    avatarColorSeed: resolveWebhookConfigCreatorAvatarColorSeed(name),
  };
});
</script>

<template>
  <TasksListFieldGeneralStructure :customize="customize" />
</template>
