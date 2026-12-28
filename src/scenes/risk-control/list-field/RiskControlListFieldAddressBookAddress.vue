<script setup lang="ts">
import { EgListFieldOverflowText, EgTag } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import styles from './RiskControlListFieldAddressBookAddress.module.css';

withDefaults(
  defineProps<{
    address: string;
    tagLabel?: string;
    showInactiveTag?: boolean;
    showTrustlineMissingTag?: boolean;
  }>(),
  {
    showInactiveTag: false,
    showTrustlineMissingTag: false,
  },
);

const { ui } = useAppI18n();
</script>

<template>
  <div :class="styles.host">
    <EgTag
      v-if="tagLabel"
      family="system"
      system-type="solid-brand"
      size="sm"
      :class="styles.inlineTag"
    >
      {{ tagLabel }}
    </EgTag>
    <EgListFieldOverflowText
      :class="styles.addressText"
      :text="address"
      variant="primary"
      tabular
    />
    <EgTag
      v-if="showInactiveTag"
      family="system"
      system-type="gray"
      size="sm"
      :class="styles.inlineTag"
    >
      {{ ui('Address Not Activated') }}
    </EgTag>
    <EgTag
      v-if="showTrustlineMissingTag"
      family="system"
      system-type="stroke-subtle"
      size="sm"
      :class="styles.inlineTag"
    >
      {{ ui('Trustline Not Established') }}
    </EgTag>
  </div>
</template>
