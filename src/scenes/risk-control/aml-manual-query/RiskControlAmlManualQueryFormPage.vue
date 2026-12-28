<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  getPinnedAddressForRow,
  resolveVerifiedTxHashForRow,
} from '@/scenes/tasks/list-field/listFieldCryptoSampleAddresses';
import {
  EgFlotation,
  EgFlotationMenu,
  EgFlotationMenuItem,
  EgFlotationTrigger,
  EgDivider,
  EgInput,
  EgLinkButton,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import ChainalysisProviderLogo from '../ChainalysisProviderLogo.vue';
import EllipticProviderLogo from '../EllipticProviderLogo.vue';
import ProjectCreateModeCard from '@/scenes/project/components/ProjectCreateModeCard.vue';
import {
  AML_CHAINALYSIS_SERVICE_PROVIDER_UI_VISIBLE,
  AML_QUERY_DIRECTION_OPTIONS,
  resolveAmlManualQueryCurrencyPickerValueFromNetworkLabel,
  resolveAmlQueryNetworkLabelFromCurrencyPickerValue,
  type AmlQueryDirectionId,
  type AmlQueryTypeId,
} from '@/scenes/risk-control/riskControlAmlQueryOptions';
import RiskControlAmlManualQueryCurrencyNetworkField from './RiskControlAmlManualQueryCurrencyNetworkField.vue';
import { teamAmlFreeRemainingQueries } from './teamAmlFreeQueryQuota';
import styles from './RiskControlAmlManualQueryFormPage.module.css';

const { ui } = useAppI18n();

const MANUAL_QUERY_TYPE_ID: AmlQueryTypeId = 'transaction-hash';

const SERVICE_PROVIDER_ELLIPTIC = 'Elliptic';
const SERVICE_PROVIDER_CHAINALYSIS = 'Chainalysis';
const AML_MANUAL_QUERY_ELLIPTIC_UNIT_FEE_DISPLAY = '$0.5';
const AML_MANUAL_QUERY_CHAINALYSIS_UNIT_FEE_DISPLAY = '$0.6';

const optionCardGroupedSurface = {
  surface: 'grouped' as const,
  groupedRowSpacing: 'compact' as const,
  groupedRowRounded: true,
};

const serviceProviderKey = ref('');
const directionId = ref<AmlQueryDirectionId | ''>('');
/** 交易查询币种步 · 与 EgCryptoTooltip v-model 同源，提交时再映射 AML 网络名。 */
const transactionCurrencyPickerValue = ref('');
const receivingAddressValue = ref('');
const transactionHashValue = ref('');

const selectedDirection = computed(
  () => AML_QUERY_DIRECTION_OPTIONS.find((option) => option.id === directionId.value),
);

function onServiceProviderSelect(provider: string) {
  if (serviceProviderKey.value === provider) {
    serviceProviderKey.value = '';
    return;
  }
  serviceProviderKey.value = provider;
}

const isEllipticProviderSelected = computed(
  () => serviceProviderKey.value === SERVICE_PROVIDER_ELLIPTIC,
);

const isChainalysisProviderSelected = computed(
  () => serviceProviderKey.value === SERVICE_PROVIDER_CHAINALYSIS,
);

watch(
  serviceProviderKey,
  (value) => {
    if (
      !AML_CHAINALYSIS_SERVICE_PROVIDER_UI_VISIBLE
      && value === SERVICE_PROVIDER_CHAINALYSIS
    ) {
      serviceProviderKey.value = '';
    }
  },
  { immediate: true },
);

const isServiceProviderSelected = computed(() => Boolean(serviceProviderKey.value.trim()));

const selectedQueryFeeDisplay = computed(() => {
  if (serviceProviderKey.value === SERVICE_PROVIDER_CHAINALYSIS) {
    return AML_MANUAL_QUERY_CHAINALYSIS_UNIT_FEE_DISPLAY;
  }
  return AML_MANUAL_QUERY_ELLIPTIC_UNIT_FEE_DISPLAY;
});

const showsManualQueryUnitFeeOnForm = computed(() => teamAmlFreeRemainingQueries.value > 0);

function selectDirection(nextDirectionId: AmlQueryDirectionId, close: () => void) {
  directionId.value = nextDirectionId;
  close();
}

const transactionQueryNetworkLabel = computed(() =>
  resolveAmlQueryNetworkLabelFromCurrencyPickerValue(transactionCurrencyPickerValue.value),
);

const canSubmit = computed(() => {
  if (!isServiceProviderSelected.value) return false;
  if (!transactionQueryNetworkLabel.value.trim()) return false;
  return (
    Boolean(directionId.value)
    && receivingAddressValue.value.trim().length > 0
    && transactionHashValue.value.trim().length > 0
  );
});

const contentRevision = computed(() =>
  [
    serviceProviderKey.value,
    directionId.value,
    transactionCurrencyPickerValue.value,
    receivingAddressValue.value.length,
    transactionHashValue.value.length,
  ].join(':'),
);

const queryTargetForResult = computed(() => {
  const hash = transactionHashValue.value.trim();
  if (hash) return hash;
  return receivingAddressValue.value.trim();
});

const queryTypeForResult = computed((): AmlQueryTypeId => MANUAL_QUERY_TYPE_ID);

const queryNetworkForResult = computed(() => transactionQueryNetworkLabel.value.trim());

/** Shell Debug：预填可提交的交易查询，用于预览提交确认 Popover。 */
function applyQaAddressQueryPreset() {
  serviceProviderKey.value = SERVICE_PROVIDER_ELLIPTIC;
  directionId.value = 'inflow';
  transactionCurrencyPickerValue.value =
    resolveAmlManualQueryCurrencyPickerValueFromNetworkLabel('Arbitrum');
  receivingAddressValue.value = getPinnedAddressForRow(0) ?? '';
  transactionHashValue.value = resolveVerifiedTxHashForRow(0);
}

const serviceProviderForResult = computed(() => serviceProviderKey.value.trim());

const directionIdForResult = computed(() => directionId.value);

defineExpose({
  canSubmit,
  contentRevision,
  selectedQueryFeeDisplay,
  queryTargetForResult,
  queryTypeForResult,
  queryNetworkForResult,
  serviceProviderForResult,
  directionIdForResult,
  applyQaAddressQueryPreset,
});
</script>

<template>
  <div class="desktopTokens" :class="styles.formStack">
    <section :class="styles.fieldBlock">
      <span :class="styles.fieldLabel">{{ ui('Transaction Query') }}</span>
      <div :class="styles.fieldBlockContent">
        <div :class="styles.queryTypeFollowupFields">
          <div :class="styles.cardBodyField">
            <span :class="styles.cardBodySectionTitle">{{ ui('Direction') }}</span>
            <EgFlotation
              :class="styles.scopeFlotationHost"
              placement="bottom"
              align="start"
              width-mode="trigger"
              :show-add="false"
              :show-menu-divider="false"
              :close-on-scroll="false"
              flip
            >
              <template #trigger="{ expanded }">
                <EgFlotationTrigger
                  :class="styles.scopeFlotationTrigger"
                  trigger-style="subtle"
                  size="md"
                  width-mode="adaptive"
                  :label="
                    selectedDirection
                      ? ui(selectedDirection.labelKey)
                      : ui('Please Select')
                  "
                  :expanded="expanded"
                />
              </template>
              <template #content="{ menuWidth, menuWidthMode, close }">
                <EgFlotationMenu
                  panel-radius="radius-md"
                  :width-mode="menuWidthMode"
                  :width="menuWidth"
                  height-mode="adaptive"
                  :show-add="false"
                  :show-divider="false"
                >
                  <EgFlotationMenuItem
                    v-for="option in AML_QUERY_DIRECTION_OPTIONS"
                    :key="option.id"
                    box-type="text"
                    :label="ui(option.labelKey)"
                    :focused="directionId === option.id"
                    @click="selectDirection(option.id, close)"
                  />
                </EgFlotationMenu>
              </template>
            </EgFlotation>
          </div>
          <div :class="styles.cardBodyField">
            <span :class="styles.cardBodySectionTitle">{{ ui('Currency') }}</span>
            <RiskControlAmlManualQueryCurrencyNetworkField
              v-model="transactionCurrencyPickerValue"
            />
          </div>
          <div :class="styles.cardBodyField">
            <span :class="styles.cardBodySectionTitle">{{ ui('Receiving Address') }}</span>
            <EgInput
              v-model="receivingAddressValue"
              width-mode="full"
              size="md"
              :placeholder="ui('Please Enter')"
              :clearable="false"
            />
          </div>
          <div :class="styles.cardBodyField">
            <span :class="styles.cardBodySectionTitle">{{ ui('Transaction Hash') }}</span>
            <EgInput
              v-model="transactionHashValue"
              width-mode="full"
              size="md"
              :placeholder="ui('Please Enter')"
              :clearable="false"
            />
          </div>
        </div>
      </div>
    </section>

    <section :class="styles.fieldBlock">
      <span :class="styles.fieldLabel">{{ ui('Service Provider') }}</span>
      <div
        :class="[styles.fieldBlockContent, styles.fieldBlockContentOptionCards]"
      >
        <div :class="styles.optionCardGroup">
        <ProjectCreateModeCard
          v-bind="optionCardGroupedSurface"
          radio-name="aml-manual-query-service-provider"
          radio-value="elliptic"
          :title="SERVICE_PROVIDER_ELLIPTIC"
          :selected="isEllipticProviderSelected"
          @select="onServiceProviderSelect(SERVICE_PROVIDER_ELLIPTIC)"
        >
          <template #description>
            <span :class="styles.serviceProviderFeeLine">
              <span :class="styles.serviceProviderFeePrimaryCluster">
                <span :class="styles.serviceProviderFeeAmount">
                  {{ AML_MANUAL_QUERY_ELLIPTIC_UNIT_FEE_DISPLAY }}
                </span>
                <span :class="styles.serviceProviderFeeSuffix">
                  {{ ui('Auto rule service provider per query sep')
                  }}{{ ui('Auto rule service provider per query unit') }}
                </span>
              </span>
              <EgDivider
                type="navigator"
                direction="vertical"
                :class="styles.serviceProviderFeeDivider"
              />
              <EgLinkButton
                :class="styles.serviceProviderLearnMore"
                tone="brand"
                size="sm"
                href="#"
                @click.stop
              >
                {{ ui('Learn more') }}
              </EgLinkButton>
            </span>
          </template>
          <template #trailing>
            <EllipticProviderLogo :class="styles.serviceProviderLogo" />
          </template>
        </ProjectCreateModeCard>
        <ProjectCreateModeCard
          v-if="AML_CHAINALYSIS_SERVICE_PROVIDER_UI_VISIBLE"
          v-bind="optionCardGroupedSurface"
          radio-name="aml-manual-query-service-provider"
          radio-value="chainalysis"
          :title="SERVICE_PROVIDER_CHAINALYSIS"
          :selected="isChainalysisProviderSelected"
          @select="onServiceProviderSelect(SERVICE_PROVIDER_CHAINALYSIS)"
        >
          <template #description>
            <span :class="styles.serviceProviderFeeLine">
              <span :class="styles.serviceProviderFeePrimaryCluster">
                <span :class="styles.serviceProviderFeeAmount">
                  {{ AML_MANUAL_QUERY_CHAINALYSIS_UNIT_FEE_DISPLAY }}
                </span>
                <span :class="styles.serviceProviderFeeSuffix">
                  {{ ui('Auto rule service provider per query sep')
                  }}{{ ui('Auto rule service provider per query unit') }}
                </span>
              </span>
              <EgDivider
                type="navigator"
                direction="vertical"
                :class="styles.serviceProviderFeeDivider"
              />
              <EgLinkButton
                :class="styles.serviceProviderLearnMore"
                tone="brand"
                size="sm"
                href="#"
                @click.stop
              >
                {{ ui('Learn more') }}
              </EgLinkButton>
            </span>
          </template>
          <template #trailing>
            <ChainalysisProviderLogo :class="styles.serviceProviderLogo" />
          </template>
        </ProjectCreateModeCard>
        </div>
      </div>
    </section>

    <section :class="styles.feeSection">
      <span :class="styles.fieldLabel">{{ ui('AML Query Fee') }}</span>
      <div :class="styles.feeSectionContent">
        <p :class="styles.queryFeeLine">
          <template v-if="showsManualQueryUnitFeeOnForm">
            <span :class="styles.queryFeeAmount">{{ selectedQueryFeeDisplay }}</span
            >{{ ui('Auto rule service provider per query sep')
            }}{{ ui('Auto rule service provider per query unit') }}
          </template>
          <span v-else :class="styles.queryFeeNoPayment">
            {{ ui('AML manual query fee no payment required') }}
          </span>
        </p>
      </div>
    </section>

    <EgDivider type="page" direction="horizontal" :class="styles.sectionDivider" />

    <section :class="styles.reminderSection">
      <div :class="styles.fieldLabelGroup">
        <span :class="styles.warmReminderLabel">{{ ui('Warm reminder') }}</span>
      </div>
      <div :class="styles.reminderSectionContent">
        <ul :class="styles.noticeList">
          <li :class="styles.noticeItem">
            {{ ui('AML query caution dangerous address') }}
          </li>
          <li :class="styles.noticeItem">
            {{ ui('AML query caution suspicious funds') }}
          </li>
          <li :class="styles.noticeItem">
            {{ ui('AML query caution coverage limit') }}
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>