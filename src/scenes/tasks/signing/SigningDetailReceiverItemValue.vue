<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  EgCryptoAddressTags,
  EgFormSubmission,
  EgTag,
  EgTooltip,
  hasAddressTags,
  type DetailItemData,
} from '@eds/desktop-components';
import detailStyles from '@eds/desktop-components/organisms/detail/Detail.module.css';
import cryptoComboStyles from '@eds/desktop-components/molecules/crypto-combo/CryptoCombo.module.css';
import cryptoAddressTagsStyles from '@eds/desktop-components/molecules/crypto-combo/CryptoAddressTags.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import {
  resolveInactiveAddressTagHoverFeedback,
  resolveReceiverAddressSideFeedback,
  resolveTrustlineTagHoverFeedback,
} from '../shared/receiverAddressAnomaly';
import {
  INACTIVE_ADDRESS_TAG_CATALOG_KEY,
  sideTagsIncludeInactiveLabel,
  sideTagsIncludeTrustlineLabel,
  stripReceiverAnomalyTagsFromSideTags,
  TRUSTLINE_TAG_CATALOG_KEY,
} from '../list-field/listFieldReceiverAnomalyTagLabels';
import DetailValueActionIcon from '../shared/DetailValueActionIcon.vue';
import type { SigningDetail } from './types';
import tagRowStyles from '../list-field/TasksListFieldReceiverAddressTags.module.css';

const props = defineProps<{
  item: DetailItemData;
  detail: SigningDetail;
  rowIndex: number;
  copyLabel: string;
  addressBookLabel?: string;
  amlSearchLabel?: string;
}>();

const emit = defineEmits<{
  amlSearch: [event: MouseEvent];
}>();

const { ui } = useAppI18n();

const copied = ref(false);
let copiedResetTimer: ReturnType<typeof setTimeout> | undefined;

const entry = computed(() => props.item.valueEntries?.[0]);

const addressTags = computed(() => entry.value?.valueAddressSideTags);

const showInactiveTag = computed(() => sideTagsIncludeInactiveLabel(addressTags.value, ui));
const showTrustlineTag = computed(() => sideTagsIncludeTrustlineLabel(addressTags.value, ui));

const inactiveFeedback = computed(() =>
  resolveInactiveAddressTagHoverFeedback(
    props.rowIndex,
    'Signing',
    addressTags.value,
    ui,
    props.detail,
  ),
);

const trustlineFeedback = computed(() =>
  resolveTrustlineTagHoverFeedback(
    props.rowIndex,
    'Signing',
    addressTags.value,
    ui,
    props.detail,
  ),
);

const displayTags = computed(() => stripReceiverAnomalyTagsFromSideTags(addressTags.value, ui));

const amlTagFeedback = computed(() =>
  resolveReceiverAddressSideFeedback(addressTags.value, ui),
);

const copyValue = computed(
  () => props.item.valueCopyText ?? entry.value?.value ?? props.item.value,
);

const aliasTag = computed(() => entry.value?.tag ?? props.item.tag);

function onCopyClick(event: MouseEvent) {
  event.stopPropagation();
  void navigator.clipboard.writeText(copyValue.value);
  copied.value = true;
  if (copiedResetTimer) clearTimeout(copiedResetTimer);
  copiedResetTimer = setTimeout(() => {
    copied.value = false;
  }, 2000);
}
</script>

<template>
  <div v-if="entry" :class="detailStyles.itemValueAddressStack">
    <div :class="detailStyles.itemValueAddressMainLine">
      <EgTag
        v-if="aliasTag"
        family="system"
        :system-type="item.tagSystemType ?? 'solid-brand'"
        size="sm"
      >
        {{ aliasTag }}
      </EgTag>
      <div :class="detailStyles.itemValueAddressInlineCluster">
        <span :class="[detailStyles.itemValueText, detailStyles.itemValueTextNowrap]">
          {{ copyValue }}
        </span>
        <div v-if="item.showValueCopy" :class="detailStyles.itemValueTrailing">
          <span
            :class="[
              cryptoComboStyles.menuCopyButton,
              copied && cryptoComboStyles.menuCopyButtonCopied,
            ]"
            @click.stop
          >
            <DetailValueActionIcon
              :label="copyLabel"
              :icon="copied ? 'eds-enable-fill' : 'eds-copy'"
              @click="onCopyClick"
            />
          </span>
          <DetailValueActionIcon
            v-if="item.showValueAddressBook"
            :label="addressBookLabel ?? copyLabel"
            icon="eds-associates"
          />
          <DetailValueActionIcon
            v-if="item.showValueAmlSearch"
            :label="amlSearchLabel ?? copyLabel"
            icon="eds-aml-search"
            @click="emit('amlSearch', $event)"
          />
        </div>
      </div>
    </div>

    <div
      v-if="
        showInactiveTag
        || showTrustlineTag
        || hasAddressTags(displayTags?.system, displayTags?.custom)
      "
      :class="[detailStyles.itemValueAddressTagsBelowHost]"
    >
      <span :class="tagRowStyles.root">
        <EgTooltip
          v-if="showInactiveTag && inactiveFeedback"
          trigger="hover"
          placement="bottom"
          align="start"
          boundary-selector=".eds-popup"
          close-on-scroll
          width-mode="adaptive"
          height-mode="adaptive"
          :scrollable="false"
          :max-width="480"
          :open-delay="120"
          :close-delay="80"
          token-scope-class="desktopTokens"
        >
          <EgTag family="system" system-type="gray" size="sm" :class="tagRowStyles.anomalyTag">
            {{ ui(INACTIVE_ADDRESS_TAG_CATALOG_KEY) }}
          </EgTag>
          <template #content>
            <div :class="cryptoAddressTagsStyles.addressSideFeedbackTooltip">
              <EgFormSubmission
                :type="inactiveFeedback.type"
                :text="inactiveFeedback.text"
                :show-link="inactiveFeedback.showLink"
                :link-label="
                  inactiveFeedback.showLink
                    ? ui(inactiveFeedback.linkLabelKey ?? 'Learn more')
                    : undefined
                "
              />
            </div>
          </template>
        </EgTooltip>
        <EgTag
          v-else-if="showInactiveTag"
          family="system"
          system-type="gray"
          size="sm"
          :class="tagRowStyles.anomalyTag"
        >
          {{ ui(INACTIVE_ADDRESS_TAG_CATALOG_KEY) }}
        </EgTag>

        <EgTooltip
          v-if="showTrustlineTag && trustlineFeedback"
          trigger="hover"
          placement="bottom"
          align="start"
          boundary-selector=".eds-popup"
          close-on-scroll
          width-mode="adaptive"
          height-mode="adaptive"
          :scrollable="false"
          :max-width="480"
          :open-delay="120"
          :close-delay="80"
          token-scope-class="desktopTokens"
        >
          <EgTag
            family="system"
            system-type="stroke-subtle"
            size="sm"
            :class="tagRowStyles.anomalyTag"
          >
            {{ ui(TRUSTLINE_TAG_CATALOG_KEY) }}
          </EgTag>
          <template #content>
            <div :class="cryptoAddressTagsStyles.addressSideFeedbackTooltip">
              <EgFormSubmission
                :type="trustlineFeedback.type"
                :text="trustlineFeedback.text"
                :show-link="trustlineFeedback.showLink"
                :link-label="
                  trustlineFeedback.showLink
                    ? ui(trustlineFeedback.linkLabelKey ?? 'Learn more')
                    : undefined
                "
              />
            </div>
          </template>
        </EgTooltip>
      </span>

      <EgCryptoAddressTags
        v-if="hasAddressTags(displayTags?.system, displayTags?.custom)"
        :tags="displayTags"
        :reveal-all="entry.valueAddressSideTagsRevealAll === true"
        :address-side-feedback="amlTagFeedback"
        :class="[detailStyles.itemValueAddressTags, detailStyles.itemValueAddressTagsBelow]"
      />
    </div>
  </div>
</template>