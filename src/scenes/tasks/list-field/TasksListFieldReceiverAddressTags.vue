<script setup lang="ts">
import { computed } from 'vue';
import {
  EgCryptoAddressTags,
  hasAddressTags,
  type CryptoAddressSideTags,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { resolveReceiverAddressSideFeedback } from '../shared/receiverAddressAnomaly';
import { stripReceiverAnomalyTagsFromSideTags } from './listFieldReceiverAnomalyTagLabels';
import styles from './TasksListFieldReceiverAddressTags.module.css';

const props = defineProps<{
  tags?: CryptoAddressSideTags;
}>();

const { ui } = useAppI18n();

const riskFeedback = computed(() => resolveReceiverAddressSideFeedback(props.tags, ui));

const displayTags = computed(() => stripReceiverAnomalyTagsFromSideTags(props.tags, ui));

const showCryptoTags = computed(
  () => hasAddressTags(displayTags.value?.system, displayTags.value?.custom),
);
</script>

<template>
  <EgCryptoAddressTags
    v-if="showCryptoTags"
    :class="styles.root"
    :tags="displayTags"
    :address-side-feedback="riskFeedback"
  />
</template>