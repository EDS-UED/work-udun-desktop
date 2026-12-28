<script setup lang="ts">
import { EgButton } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import styles from '../waas-project/list-field/WaasListFieldSubAddressActions.module.css';

withDefaults(
  defineProps<{
    collectEnabled?: boolean;
    /** 主资产行 md；展开子网络行 sm */
    buttonSize?: 'sm' | 'md';
  }>(),
  {
    collectEnabled: true,
    buttonSize: 'md',
  },
);

const { ui } = useAppI18n();

const emit = defineEmits<{
  send: [];
}>();
</script>

<template>
  <div :class="styles.actionCell" @click.stop>
    <EgButton variant="text" tone="brand" :size="buttonSize" @click="emit('send')">
      {{ ui('Send') }}
    </EgButton>

    <EgButton
      variant="solid"
      :size="buttonSize"
      tone="brand"
      :disabled="!collectEnabled"
    >
      {{ ui('Collection') }}
    </EgButton>
  </div>
</template>