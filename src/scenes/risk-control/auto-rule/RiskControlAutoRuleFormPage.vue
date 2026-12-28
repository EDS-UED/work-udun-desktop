<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  EgFlotation,
  EgFlotationMenu,
  EgFlotationMenuItem,
  EgFlotationTrigger,
  EgButton,
  EgFormSubmission,
  EgIcon,
  EgDivider,
  EgInput,
  EgLinkButton,
} from '@eds/desktop-components';
import feedbackStyles from '@eds/desktop-components/molecules/feedback/Feedback.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import ProjectCreateModeCard from '@/scenes/project/components/ProjectCreateModeCard.vue';
import type { RiskControlAutoRuleFormDraft, RiskControlAutoRuleFormMode } from './useRiskControlAutoRuleFlow';
import {
  autoRuleNameHasInvalidCharacters,
  autoRuleNameIsValid,
  autoRuleNameLengthValid,
  CHAINALYSIS_RISK_LEVEL_OPTIONS,
  validateAutoRuleChainalysisRiskLevel,
  validateAutoRuleRiskRatingCriteria,
  validateAutoRuleRiskScoreThreshold,
} from './riskControlAutoRuleFormValidation';
import RiskControlAutoRuleSkipCheckRows from './RiskControlAutoRuleSkipCheckRows.vue';
import RiskControlAutoRuleOutflowCurrencyField from './RiskControlAutoRuleOutflowCurrencyField.vue';
import RiskControlAutoRuleOutflowWalletPicker from './RiskControlAutoRuleOutflowWalletPicker.vue';
import RiskControlAutoRuleRecipientPicker from './RiskControlAutoRuleRecipientPicker.vue';
import RiskControlFormHintInfoTrigger from '../RiskControlFormHintInfoTrigger.vue';
import {
  INFLOW_TRIGGER_TYPE_OPTIONS,
  isInflowTriggerTypeKey,
} from './riskControlAutoRuleInflowTriggerOptions';
import {
  OUTFLOW_WAAS_PROJECT_OPTIONS,
  outflowWalletLabelForId,
} from './riskControlAutoRuleOutflowScopeOptions';
import ChainalysisProviderLogo from '../ChainalysisProviderLogo.vue';
import EllipticProviderLogo from '../EllipticProviderLogo.vue';
import { AML_CHAINALYSIS_SERVICE_PROVIDER_UI_VISIBLE } from '@/scenes/risk-control/riskControlAmlQueryOptions';
import styles from './RiskControlAutoRuleFormPage.module.css';

const WITHDRAWAL_TYPE_MANUAL = 'Manual Transfer';
const WITHDRAWAL_TYPE_API = 'API Payout';
const SERVICE_PROVIDER_ELLIPTIC = 'Elliptic';
const SERVICE_PROVIDER_CHAINALYSIS = 'Chainalysis';
const AUTO_RULE_ELLIPTIC_UNIT_FEE_DISPLAY = '$0.5';
const AUTO_RULE_CHAINALYSIS_UNIT_FEE_DISPLAY = '$0.6';
const RISK_CONTROL_ACTION_ALARM = 'Alarm the reviewer(s)/signer(s)';
const RISK_CONTROL_ACTION_REJECT = 'Reject the withdrawal request';
const EXCEPTION_HANDLING_SKIP_QUERY = 'Skip the query';
const EXCEPTION_HANDLING_NOTIFY_DESIGNATED =
  'Notify designated personnel to handle';
const RISK_ALERT_IN_APP = 'In-app notification';
const RISK_ALERT_EMAIL = 'Email notification';
const SCOPE_PICKER_MENU_MAX_HEIGHT = 310;

const optionCardGroupedSurface = {
  surface: 'grouped' as const,
  groupedRowSpacing: 'compact' as const,
  groupedRowRounded: true,
};

const props = defineProps<{
  mode: RiskControlAutoRuleFormMode;
  draft: RiskControlAutoRuleFormDraft;
  nameExists: (name: string, excludeId?: string) => boolean;
  scopeTaken: (scopeLabel: string, withdrawalTypeKey: string, excludeId?: string) => boolean;
  requestSkipDisableConfirm: (field: 'skipWhitelist' | 'skipInternal') => void;
  excludeRuleId?: string;
}>();

const emit = defineEmits<{
  'update:draft': [value: RiskControlAutoRuleFormDraft];
  submit: [];
}>();

const { ui } = useAppI18n();

const ruleNameBlurred = ref(false);
const ruleNameFocused = ref(false);
const riskScoreBlurred = ref(false);
const localDraft = computed({
  get: () => props.draft,
  set: (value) => emit('update:draft', value),
});

watch(
  () => props.draft.direction,
  () => {
    ruleNameBlurred.value = false;
    riskScoreBlurred.value = false;
  },
);

watch(
  () => localDraft.value.direction,
  (direction, previousDirection) => {
    if (direction !== 'inflow') return;
    if (localDraft.value.withdrawalTypeKey) return;
    if (INFLOW_TRIGGER_TYPE_OPTIONS.length !== 1) return;
    if (previousDirection === 'inflow') return;
    patchDraft({ withdrawalTypeKey: INFLOW_TRIGGER_TYPE_OPTIONS[0].titleKey });
  },
  { immediate: true },
);

const isOutflow = computed(() => localDraft.value.direction === 'outflow');

const isChainalysisServiceProvider = computed(
  () => localDraft.value.serviceProvider === SERVICE_PROVIDER_CHAINALYSIS,
);

const showChainalysisServiceProviderCard = computed(
  () => AML_CHAINALYSIS_SERVICE_PROVIDER_UI_VISIBLE,
);

const chainalysisRiskLevelTriggerLabel = computed(() => {
  const selected = localDraft.value.riskScoreThreshold.trim();
  if (selected && validateAutoRuleChainalysisRiskLevel(selected)) {
    return selected;
  }
  return ui('Please Select');
});

const riskAlertRecipientsHintKey = computed(() =>
  isOutflow.value
    ? 'Auto rule risk alert recipients hint'
    : 'Auto rule risk alert recipients inflow hint',
);

const autoRuleFormFootnoteKey = computed(() =>
  isOutflow.value ? 'AML query caution coverage limit' : 'Auto rule form footnote inflow',
);

const riskScoreThresholdHintPrefixKey = computed(() =>
  isOutflow.value
    ? 'Auto rule risk score threshold hint prefix'
    : 'Auto rule risk score threshold hint prefix inflow',
);

const riskScoreThresholdHintSuffixKey = computed(() =>
  isOutflow.value
    ? 'Auto rule risk score threshold hint suffix'
    : 'Auto rule risk score threshold hint suffix inflow',
);

const chainalysisRiskLevelHintKey = computed(() =>
  isOutflow.value
    ? 'Auto rule chainalysis risk level hint'
    : 'Auto rule chainalysis risk level hint inflow',
);

function riskAlertRecipientsValid(draft: RiskControlAutoRuleFormDraft): boolean {
  if (draft.riskAlertRecipientKeys.length === 0) return false;
  if (
    draft.riskAlertRecipientKeys.includes(RISK_ALERT_IN_APP)
    && draft.riskAlertInAppRecipientIds.length === 0
  ) {
    return false;
  }
  if (
    draft.riskAlertRecipientKeys.includes(RISK_ALERT_EMAIL)
    && draft.riskAlertEmailTeamMemberIds.length === 0
  ) {
    return false;
  }
  return true;
}

const isManualOutflowSelected = computed(
  () => localDraft.value.withdrawalTypeKey === WITHDRAWAL_TYPE_MANUAL,
);

const isApiOutflowSelected = computed(
  () => localDraft.value.withdrawalTypeKey === WITHDRAWAL_TYPE_API,
);

const outflowCurrencyScopeSelected = computed(() => {
  if (!isOutflow.value) {
    return Boolean(localDraft.value.scopeTarget.trim());
  }
  if (isManualOutflowSelected.value) {
    return localDraft.value.scopeWalletIds.length > 0;
  }
  if (isApiOutflowSelected.value) {
    return Boolean(localDraft.value.scopeTarget.trim());
  }
  return false;
});

const triggerCurrencyScopeToastKey = computed(() => {
  if (!isOutflow.value || isApiOutflowSelected.value) {
    return 'Auto rule select waas project before currency';
  }
  return 'Auto rule select wallet before currency';
});

const scopeWaasTriggerLabel = computed(() => {
  const trimmed = localDraft.value.scopeTarget.trim();
  if (!trimmed) return '';
  const matched = OUTFLOW_WAAS_PROJECT_OPTIONS.find(
    (option) => option.label === trimmed || option.id === trimmed,
  );
  return matched?.label ?? trimmed;
});

const ruleNameShowValidation = computed(
  () => ruleNameBlurred.value && !ruleNameFocused.value,
);

const ruleNameDuplicateActive = computed(() => {
  if (!ruleNameShowValidation.value) return false;
  const trimmed = localDraft.value.ruleName.trim();
  return trimmed.length >= 2 && props.nameExists(trimmed, props.excludeRuleId);
});

const ruleNameSubmissionType = computed(() => {
  if (!ruleNameShowValidation.value) return 'notes' as const;
  const name = localDraft.value.ruleName;
  if (autoRuleNameHasInvalidCharacters(name)) return 'danger' as const;
  if (ruleNameDuplicateActive.value) return 'danger' as const;
  if (!autoRuleNameLengthValid(name)) return 'danger' as const;
  return 'notes' as const;
});

const ruleNameSubmissionText = computed(() => {
  const name = localDraft.value.ruleName;
  if (ruleNameShowValidation.value && autoRuleNameHasInvalidCharacters(name)) {
    return ui('Please enter a valid rule name');
  }
  if (ruleNameDuplicateActive.value) {
    return ui('Auto rule name already exists');
  }
  return ui('Auto rule name length hint');
});

const riskScoreErrorKey = computed(() => {
  if (!riskScoreBlurred.value) return '';
  if (isChainalysisServiceProvider.value) {
    if (!validateAutoRuleChainalysisRiskLevel(localDraft.value.riskScoreThreshold)) {
      return 'Auto rule chainalysis risk level required';
    }
    return '';
  }
  if (!validateAutoRuleRiskScoreThreshold(localDraft.value.riskScoreThreshold)) {
    return 'Auto rule risk score invalid';
  }
  return '';
});

const riskScoreThresholdHintValue = computed(
  () => localDraft.value.riskScoreThreshold.trim(),
);

const confirmLabel = computed(() =>
  ui(props.mode === 'create' ? 'Create' : 'Save'),
);

const canSubmit = computed(() => {
  if (!autoRuleNameIsValid(localDraft.value.ruleName)) return false;
  if (props.nameExists(localDraft.value.ruleName.trim(), props.excludeRuleId)) return false;
  if (
    !validateAutoRuleRiskRatingCriteria(
      localDraft.value.serviceProvider,
      localDraft.value.riskScoreThreshold,
    )
  ) {
    return false;
  }
  if (!localDraft.value.serviceProvider.trim()) return false;
  if (isOutflow.value) {
    if (!localDraft.value.withdrawalTypeKey) return false;
    if (localDraft.value.withdrawalTypeKey === WITHDRAWAL_TYPE_MANUAL) {
      const ids = localDraft.value.scopeWalletIds;
      if (!ids.length) return false;
      for (const id of ids) {
        const label = outflowWalletLabelForId(id);
        if (props.scopeTaken(label, WITHDRAWAL_TYPE_MANUAL, props.excludeRuleId)) {
          return false;
        }
      }
    } else {
      const scope = localDraft.value.scopeTarget.trim();
      if (!scope) return false;
      if (
        props.scopeTaken(scope, localDraft.value.withdrawalTypeKey, props.excludeRuleId)
      ) {
        return false;
      }
    }
    if (!localDraft.value.riskControlActionKey.trim()) return false;
    if (!localDraft.value.exceptionHandlingKey.trim()) return false;
    if (
      localDraft.value.exceptionHandlingKey === EXCEPTION_HANDLING_NOTIFY_DESIGNATED
      && localDraft.value.exceptionHandlerMemberIds.length === 0
    ) {
      return false;
    }
  } else {
    if (!isInflowTriggerTypeKey(localDraft.value.withdrawalTypeKey)) return false;
    const scope = localDraft.value.scopeTarget.trim();
    if (!scope) return false;
    if (props.scopeTaken(scope, '', props.excludeRuleId)) {
      return false;
    }
  }
  if (!riskAlertRecipientsValid(localDraft.value)) return false;
  return true;
});

function isScopeOptionDisabled(label: string, withdrawalTypeKey: string) {
  return props.scopeTaken(label, withdrawalTypeKey, props.excludeRuleId);
}

function selectOutflowScope(
  label: string,
  withdrawalTypeKey: string,
  close: () => void,
) {
  if (isScopeOptionDisabled(label, withdrawalTypeKey)) return;
  patchDraft({ scopeTarget: label });
  close();
}

function selectInflowScope(label: string, close: () => void) {
  if (isScopeOptionDisabled(label, '')) return;
  patchDraft({ scopeTarget: label, waasProject: label });
  close();
}

function onServiceProviderSelect(provider: string) {
  if (localDraft.value.serviceProvider === provider) {
    patchDraft({ serviceProvider: '' });
    return;
  }
  if (provider === SERVICE_PROVIDER_CHAINALYSIS) {
    patchDraft({ serviceProvider: provider, riskScoreThreshold: '' });
    riskScoreBlurred.value = false;
    return;
  }
  if (provider === SERVICE_PROVIDER_ELLIPTIC) {
    const previousThreshold = localDraft.value.riskScoreThreshold;
    patchDraft({
      serviceProvider: provider,
      riskScoreThreshold: validateAutoRuleRiskScoreThreshold(previousThreshold)
        ? previousThreshold
        : '7.0',
    });
    riskScoreBlurred.value = false;
    return;
  }
  patchDraft({ serviceProvider: provider });
}

function onChainalysisRiskLevelSelect(level: string, close: () => void) {
  patchDraft({ riskScoreThreshold: level });
  riskScoreBlurred.value = true;
  close();
}

function onChainalysisRiskLevelMenuDismissed() {
  riskScoreBlurred.value = true;
}

function toggleDraftSingleChoice(
  field: 'riskControlActionKey' | 'exceptionHandlingKey',
  value: string,
) {
  patchDraft({
    [field]: localDraft.value[field] === value ? '' : value,
  });
}

function toggleRiskAlertRecipientKey(key: string) {
  const current = localDraft.value.riskAlertRecipientKeys;
  if (current.includes(key)) {
    const nextKeys = current.filter((entry) => entry !== key);
    if (key === RISK_ALERT_IN_APP) {
      patchDraft({
        riskAlertRecipientKeys: nextKeys,
        riskAlertInAppRecipientIds: [],
      });
      return;
    }
    if (key === RISK_ALERT_EMAIL) {
      patchDraft({
        riskAlertRecipientKeys: nextKeys,
        riskAlertEmailTeamMemberIds: [],
        riskAlertOtherEmails: [],
      });
      return;
    }
    patchDraft({ riskAlertRecipientKeys: nextKeys });
    return;
  }
  patchDraft({ riskAlertRecipientKeys: [...current, key] });
}

function onExceptionHandlingSelect(key: string) {
  if (localDraft.value.exceptionHandlingKey === key) {
    patchDraft({ exceptionHandlingKey: '', exceptionHandlerMemberIds: [] });
    return;
  }
  patchDraft({
    exceptionHandlingKey: key,
    exceptionHandlerMemberIds:
      key === EXCEPTION_HANDLING_NOTIFY_DESIGNATED
        ? localDraft.value.exceptionHandlerMemberIds
        : [],
  });
}

function onExceptionHandlerMembers(ids: string[]) {
  patchDraft({ exceptionHandlerMemberIds: ids });
}

function onWithdrawalTypeSelect(key: string) {
  if (localDraft.value.withdrawalTypeKey === key) {
    patchDraft({
      withdrawalTypeKey: '',
      scopeTarget: '',
      scopeWalletIds: [],
      currencyEntries: [],
    });
    return;
  }
  patchDraft({
    withdrawalTypeKey: key,
    scopeTarget: '',
    scopeWalletIds: [],
    currencyEntries: [],
  });
}

function onInflowTriggerTypeSelect(key: string) {
  if (localDraft.value.withdrawalTypeKey === key) {
    patchDraft({
      withdrawalTypeKey: '',
      scopeTarget: '',
      waasProject: '',
      currencyEntries: [],
    });
    return;
  }
  patchDraft({
    withdrawalTypeKey: key,
    scopeTarget: '',
    waasProject: '',
    currencyEntries: [],
  });
}

watch(
  () => localDraft.value.serviceProvider,
  (provider) => {
    if (
      !showChainalysisServiceProviderCard.value
      && provider === SERVICE_PROVIDER_CHAINALYSIS
    ) {
      patchDraft({ serviceProvider: '', riskScoreThreshold: '' });
    }
  },
  { immediate: true },
);

function patchDraft(partial: Partial<RiskControlAutoRuleFormDraft>) {
  emit('update:draft', { ...localDraft.value, ...partial });
}

function onRuleNameFocus() {
  ruleNameFocused.value = true;
}

function onRuleNameBlur() {
  ruleNameFocused.value = false;
  ruleNameBlurred.value = true;
}

function onRiskScoreBlur() {
  riskScoreBlurred.value = true;
}

function onSubmitClick() {
  ruleNameBlurred.value = true;
  riskScoreBlurred.value = true;
  if (!canSubmit.value) return;
  emit('submit');
}

function onSkipCheckboxUpdate(field: 'skipWhitelist' | 'skipInternal', next: boolean) {
  if (next) {
    patchDraft({ [field]: true });
    return;
  }
  props.requestSkipDisableConfirm(field);
}

defineExpose({
  canSubmit,
  confirmLabel,
  submitForm: onSubmitClick,
});
</script>

<template>
  <div class="desktopTokens" :class="styles.formStack">
          <div :class="styles.fieldBlock">
            <span :class="styles.fieldLabel">{{ ui('Rule Name') }}</span>
            <EgInput
              :model-value="localDraft.ruleName"
              width-mode="full"
              :placeholder="ui('Please Enter')"
              @update:model-value="(value) => patchDraft({ ruleName: value })"
              @focus="onRuleNameFocus"
              @blur="onRuleNameBlur"
            />
            <EgFormSubmission
              :type="ruleNameSubmissionType"
              :show-link="false"
              :text="ruleNameSubmissionText"
            />
          </div>

          <section :class="styles.fieldBlock">
            <div :class="styles.fieldLabelRow">
              <span :class="styles.fieldLabel">{{ ui('Auto rule trigger condition') }}</span>
              <RiskControlFormHintInfoTrigger
                v-if="isOutflow"
                button-label-key="Auto rule trigger condition"
                :hint-keys="['Auto rule outflow trigger hint']"
              />
            </div>
            <div :class="styles.fieldBlockContent">
              <div
                v-if="isOutflow"
                role="radiogroup"
                :aria-label="ui('Withdrawal Type')"
                :class="styles.optionCardGroup"
              >
                <span :class="styles.outflowRuleTypeLabel">{{ ui('Withdrawal Type') }}</span>
                  <ProjectCreateModeCard
                    v-bind="optionCardGroupedSurface"
                    expand-style="embeddedPanel"
                    radio-name="auto-rule-withdrawal-type"
                    radio-value="manual"
                    :title="ui('Auto rule manual withdrawal title')"
                    :description="ui('Auto rule manual withdrawal description')"
                    :selected="isManualOutflowSelected"
                    @select="onWithdrawalTypeSelect(WITHDRAWAL_TYPE_MANUAL)"
                  >
                    <div
                      :class="styles.embeddedPanelBody"
                      @click.stop
                      @mousedown.stop
                    >
                      <div :class="styles.cardBodyField">
                        <span :class="styles.cardBodySectionTitle">{{ ui('Wallet') }}</span>
                        <div :class="styles.scopeFlotationHost">
                          <RiskControlAutoRuleOutflowWalletPicker
                            :class="styles.scopeFlotationTrigger"
                            :model-value="localDraft.scopeWalletIds"
                            :is-option-disabled="
                              (label) => isScopeOptionDisabled(label, WITHDRAWAL_TYPE_MANUAL)
                            "
                            @update:model-value="patchDraft({ scopeWalletIds: $event })"
                          />
                        </div>
                      </div>
                      <div :class="styles.cardBodyField">
                        <span :class="styles.cardBodySectionTitle">{{ ui('Currency') }}</span>
                        <RiskControlAutoRuleOutflowCurrencyField
                          :model-value="localDraft.currencyEntries"
                          :scope-selected="outflowCurrencyScopeSelected"
                          :scope-required-toast-key="triggerCurrencyScopeToastKey"
                          @update:model-value="patchDraft({ currencyEntries: $event })"
                        />
                      </div>
                      <RiskControlAutoRuleSkipCheckRows
                        :skip-whitelist="localDraft.skipWhitelist"
                        :skip-internal="localDraft.skipInternal"
                        @skip-update="onSkipCheckboxUpdate"
                      />
                    </div>
                  </ProjectCreateModeCard>
                  <ProjectCreateModeCard
                    v-bind="optionCardGroupedSurface"
                    expand-style="embeddedPanel"
                    radio-name="auto-rule-withdrawal-type"
                    radio-value="api"
                    :title="ui('API Payout')"
                    :description="ui('Auto rule API payout description')"
                    :selected="isApiOutflowSelected"
                    @select="onWithdrawalTypeSelect(WITHDRAWAL_TYPE_API)"
                  >
                    <div
                      :class="styles.embeddedPanelBody"
                      @click.stop
                      @mousedown.stop
                    >
                      <div :class="styles.cardBodyField">
                        <span :class="styles.cardBodySectionTitle">{{ ui('WaaS Project') }}</span>
                        <EgFlotation
                          :class="styles.scopeFlotationHost"
                          placement="bottom"
                          align="start"
                          width-mode="trigger"
                          :show-add="false"
                          :show-menu-divider="false"
                          close-on-scroll
                        >
                          <template #trigger="{ expanded }">
                            <EgFlotationTrigger
                              :class="styles.scopeFlotationTrigger"
                              trigger-style="subtle"
                              size="md"
                              width-mode="adaptive"
                              :label="scopeWaasTriggerLabel || ui('Please Select')"
                              :expanded="expanded"
                            />
                          </template>
                          <template #content="{ menuWidth, menuWidthMode, close }">
                            <EgFlotationMenu
                              panel-radius="radius-md"
                              :width-mode="menuWidthMode"
                              :width="menuWidth"
                              height-mode="adaptive"
                              :max-height="SCOPE_PICKER_MENU_MAX_HEIGHT"
                              :scrollable="true"
                              :list-scroll="true"
                              :show-add="false"
                              :show-divider="false"
                            >
                              <EgFlotationMenuItem
                                v-for="option in OUTFLOW_WAAS_PROJECT_OPTIONS"
                                :key="option.id"
                                box-type="text"
                                :label="option.label"
                                :show-tag="false"
                                :disabled="isScopeOptionDisabled(option.label, WITHDRAWAL_TYPE_API)"
                                :focused="localDraft.scopeTarget === option.label"
                                @click="selectOutflowScope(option.label, WITHDRAWAL_TYPE_API, close)"
                              />
                            </EgFlotationMenu>
                          </template>
                        </EgFlotation>
                      </div>
                      <div :class="styles.cardBodyField">
                        <span :class="styles.cardBodySectionTitle">{{ ui('Currency') }}</span>
                        <RiskControlAutoRuleOutflowCurrencyField
                          :model-value="localDraft.currencyEntries"
                          :scope-selected="outflowCurrencyScopeSelected"
                          :scope-required-toast-key="triggerCurrencyScopeToastKey"
                          @update:model-value="patchDraft({ currencyEntries: $event })"
                        />
                      </div>
                      <RiskControlAutoRuleSkipCheckRows
                        :skip-whitelist="localDraft.skipWhitelist"
                        :skip-internal="localDraft.skipInternal"
                        @skip-update="onSkipCheckboxUpdate"
                      />
                    </div>
                  </ProjectCreateModeCard>
              </div>
              <div
                v-else
                role="radiogroup"
                :aria-label="ui('Deposit Method')"
                :class="styles.optionCardGroup"
              >
                <span :class="styles.outflowRuleTypeLabel">{{ ui('Deposit Method') }}</span>
                  <ProjectCreateModeCard
                    v-for="option in INFLOW_TRIGGER_TYPE_OPTIONS"
                    :key="option.id"
                    v-bind="optionCardGroupedSurface"
                    expand-style="embeddedPanel"
                    radio-name="auto-rule-inflow-trigger-type"
                    :radio-value="option.id"
                    :title="ui(option.titleKey)"
                    :description="''"
                    :selected="localDraft.withdrawalTypeKey === option.titleKey"
                    @select="onInflowTriggerTypeSelect(option.titleKey)"
                  >
                    <div
                      :class="styles.embeddedPanelBody"
                      @click.stop
                      @mousedown.stop
                    >
                      <div :class="styles.cardBodyField">
                        <span :class="styles.cardBodySectionTitle">{{ ui('Wallet') }}</span>
                        <EgFlotation
                          :class="styles.scopeFlotationHost"
                          placement="bottom"
                          align="start"
                          width-mode="trigger"
                          :show-add="false"
                          :show-menu-divider="false"
                          close-on-scroll
                        >
                          <template #trigger="{ expanded }">
                            <EgFlotationTrigger
                              :class="styles.scopeFlotationTrigger"
                              trigger-style="subtle"
                              size="md"
                              width-mode="adaptive"
                              :label="scopeWaasTriggerLabel || ui('Please Select')"
                              :expanded="expanded"
                            />
                          </template>
                          <template #content="{ menuWidth, menuWidthMode, close }">
                            <EgFlotationMenu
                              panel-radius="radius-md"
                              :width-mode="menuWidthMode"
                              :width="menuWidth"
                              height-mode="adaptive"
                              :max-height="SCOPE_PICKER_MENU_MAX_HEIGHT"
                              :scrollable="true"
                              :list-scroll="true"
                              :show-add="false"
                              :show-divider="false"
                            >
                              <EgFlotationMenuItem
                                v-for="waasOption in OUTFLOW_WAAS_PROJECT_OPTIONS"
                                :key="waasOption.id"
                                box-type="text"
                                :label="waasOption.label"
                                :show-tag="false"
                                :disabled="isScopeOptionDisabled(waasOption.label, '')"
                                :focused="localDraft.scopeTarget === waasOption.label"
                                @click="selectInflowScope(waasOption.label, close)"
                              />
                            </EgFlotationMenu>
                          </template>
                        </EgFlotation>
                      </div>
                      <div :class="styles.cardBodyField">
                        <span :class="styles.cardBodySectionTitle">{{ ui('Currency') }}</span>
                        <RiskControlAutoRuleOutflowCurrencyField
                          :model-value="localDraft.currencyEntries"
                          :scope-selected="outflowCurrencyScopeSelected"
                          :scope-required-toast-key="triggerCurrencyScopeToastKey"
                          @update:model-value="patchDraft({ currencyEntries: $event })"
                        />
                      </div>
                    </div>
                  </ProjectCreateModeCard>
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
                  radio-name="auto-rule-service-provider"
                  radio-value="elliptic"
                  :title="SERVICE_PROVIDER_ELLIPTIC"
                  :selected="localDraft.serviceProvider === SERVICE_PROVIDER_ELLIPTIC"
                  @select="onServiceProviderSelect(SERVICE_PROVIDER_ELLIPTIC)"
                >
                  <template #description>
                    <span :class="styles.serviceProviderFeeLine">
                      <span :class="styles.serviceProviderFeePrimaryCluster">
                        <span :class="styles.serviceProviderFeeAmount">
                          {{ AUTO_RULE_ELLIPTIC_UNIT_FEE_DISPLAY }}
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
                  v-if="showChainalysisServiceProviderCard"
                  v-bind="optionCardGroupedSurface"
                  radio-name="auto-rule-service-provider"
                  radio-value="chainalysis"
                  :title="SERVICE_PROVIDER_CHAINALYSIS"
                  :selected="localDraft.serviceProvider === SERVICE_PROVIDER_CHAINALYSIS"
                  @select="onServiceProviderSelect(SERVICE_PROVIDER_CHAINALYSIS)"
                >
                  <template #description>
                    <span :class="styles.serviceProviderFeeLine">
                      <span :class="styles.serviceProviderFeePrimaryCluster">
                        <span :class="styles.serviceProviderFeeAmount">
                          {{ AUTO_RULE_CHAINALYSIS_UNIT_FEE_DISPLAY }}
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

          <section
            v-if="isOutflow"
            :class="[styles.fieldBlock, styles.fieldBlockHasHint]"
          >
            <div :class="styles.fieldLabelGroup">
              <span :class="styles.fieldLabel">{{ ui('Screening Node') }}</span>
              <p :class="styles.fieldHintWarning">
                {{ ui('Auto rule screening node timing notice') }}
              </p>
            </div>
          </section>

          <div :class="styles.fieldBlock">
            <div :class="styles.fieldLabelRow">
              <span :class="styles.fieldLabel">{{ ui('Risk Rating Criteria') }}</span>
              <RiskControlFormHintInfoTrigger
                v-if="!isChainalysisServiceProvider"
                button-label-key="Risk Rating Criteria"
                rich-risk-score-hint
              />
            </div>
            <div :class="styles.fieldBlockContent">
              <EgInput
                v-if="!isChainalysisServiceProvider"
                :model-value="localDraft.riskScoreThreshold"
                width-mode="full"
                :placeholder="ui('Please Enter')"
                @update:model-value="(value) => patchDraft({ riskScoreThreshold: value })"
                @blur="onRiskScoreBlur"
              />
              <EgFlotation
                v-else
                :class="styles.scopeFlotationHost"
                placement="bottom"
                align="start"
                width-mode="trigger"
                :show-add="false"
                :show-menu-divider="false"
                close-on-scroll
                @close="onChainalysisRiskLevelMenuDismissed"
              >
                <template #trigger="{ expanded }">
                  <EgFlotationTrigger
                    :key="localDraft.riskScoreThreshold || 'chainalysis-level-empty'"
                    :class="styles.scopeFlotationTrigger"
                    trigger-style="subtle"
                    size="md"
                    width-mode="adaptive"
                    :label="chainalysisRiskLevelTriggerLabel"
                    :expanded="expanded"
                  />
                </template>
                <template #content="{ menuWidth, menuWidthMode, close }">
                  <EgFlotationMenu
                    panel-radius="radius-md"
                    :width-mode="menuWidthMode"
                    :width="menuWidth"
                    height-mode="adaptive"
                    :scrollable="true"
                    :list-scroll="true"
                    :show-add="false"
                    :show-divider="false"
                  >
                    <EgFlotationMenuItem
                      v-for="level in CHAINALYSIS_RISK_LEVEL_OPTIONS"
                      :key="level"
                      box-type="text"
                      :label="level"
                      :show-tag="false"
                      :focused="localDraft.riskScoreThreshold === level"
                      @click="onChainalysisRiskLevelSelect(level, close)"
                    />
                  </EgFlotationMenu>
                </template>
              </EgFlotation>
              <div
                v-if="!(riskScoreBlurred && riskScoreErrorKey)"
                class="eds-form-submission"
                :class="feedbackStyles.formSubmission"
              >
                <span :class="feedbackStyles.formIcon">
                  <EgIcon name="eds-information-fill" fit fill-tone="primary" />
                </span>
                <span :class="feedbackStyles.formBody">
                  <span :class="feedbackStyles.formText">
                    <template v-if="isChainalysisServiceProvider">
                      {{ ui(chainalysisRiskLevelHintKey) }}
                    </template>
                    <template v-else>
                      {{ ui(riskScoreThresholdHintPrefixKey) }}<span :class="styles.riskScoreThresholdHintValue">{{ riskScoreThresholdHintValue }}</span>{{ ui(riskScoreThresholdHintSuffixKey) }}
                    </template>
                  </span>
                </span>
              </div>
              <EgFormSubmission
                v-if="riskScoreBlurred && riskScoreErrorKey"
                type="danger"
                :show-link="false"
                :text="ui(riskScoreErrorKey)"
              />
            </div>
          </div>

          <section v-if="isOutflow" :class="styles.fieldBlock">
            <div :class="styles.fieldLabelRow">
              <span :class="styles.fieldLabel">{{ ui('Risk control action') }}</span>
              <RiskControlFormHintInfoTrigger
                button-label-key="Risk control action"
                :hint-keys="['Auto rule risk control action hint']"
              />
            </div>
            <div
              :class="[styles.fieldBlockContent, styles.fieldBlockContentOptionCards]"
            >
              <div :class="styles.optionCardGroup">
                <ProjectCreateModeCard
                  v-bind="optionCardGroupedSurface"
                  radio-name="auto-rule-risk-action"
                  radio-value="alarm"
                  :title="ui('Alarm the reviewer(s)/signer(s)')"
                  :description="''"
                  :selected="localDraft.riskControlActionKey === RISK_CONTROL_ACTION_ALARM"
                  @select="toggleDraftSingleChoice('riskControlActionKey', RISK_CONTROL_ACTION_ALARM)"
                />
                <ProjectCreateModeCard
                  v-bind="optionCardGroupedSurface"
                  radio-name="auto-rule-risk-action"
                  radio-value="reject"
                  :title="ui('Reject the withdrawal request')"
                  :description="''"
                  :selected="localDraft.riskControlActionKey === RISK_CONTROL_ACTION_REJECT"
                  @select="toggleDraftSingleChoice('riskControlActionKey', RISK_CONTROL_ACTION_REJECT)"
                />
              </div>
            </div>
          </section>

          <section v-if="isOutflow" :class="styles.fieldBlock">
            <div :class="styles.fieldLabelRow">
              <span :class="styles.fieldLabel">{{ ui('Screening Exception handling') }}</span>
              <RiskControlFormHintInfoTrigger
                button-label-key="Screening Exception handling"
                :hint-keys="['Auto rule exception handling hint']"
              />
            </div>
            <div
              :class="[styles.fieldBlockContent, styles.fieldBlockContentOptionCards]"
            >
              <div :class="styles.optionCardGroup">
                <ProjectCreateModeCard
                  v-bind="optionCardGroupedSurface"
                  radio-name="auto-rule-exception"
                  radio-value="skip-query"
                  :title="ui('Skip the query')"
                  :description="''"
                  :selected="localDraft.exceptionHandlingKey === EXCEPTION_HANDLING_SKIP_QUERY"
                  @select="onExceptionHandlingSelect(EXCEPTION_HANDLING_SKIP_QUERY)"
                />
                <ProjectCreateModeCard
                  v-bind="optionCardGroupedSurface"
                  radio-name="auto-rule-exception"
                  radio-value="notify-designated"
                  expand-style="embeddedPanel"
                  :title="ui('Notify designated personnel to handle')"
                  :description="''"
                  :selected="
                    localDraft.exceptionHandlingKey === EXCEPTION_HANDLING_NOTIFY_DESIGNATED
                  "
                  @select="onExceptionHandlingSelect(EXCEPTION_HANDLING_NOTIFY_DESIGNATED)"
                >
                  <div :class="styles.cardBodyField">
                    <span :class="styles.cardBodySectionTitle">{{
                      ui('Auto rule exception handler label')
                    }}</span>
                    <RiskControlAutoRuleRecipientPicker
                      picker-mode="single"
                      :show-title="false"
                      :model-value="localDraft.exceptionHandlerMemberIds"
                      @update:model-value="onExceptionHandlerMembers"
                    />
                  </div>
                </ProjectCreateModeCard>
              </div>
            </div>
          </section>

          <section :class="styles.fieldBlock">
            <div :class="styles.fieldLabelRow">
              <span :class="styles.fieldLabel">{{ ui('Risk Alert Recipient') }}</span>
              <RiskControlFormHintInfoTrigger
                button-label-key="Risk Alert Recipient"
                :hint-keys="[riskAlertRecipientsHintKey]"
              />
            </div>
            <div
              :class="[styles.fieldBlockContent, styles.fieldBlockContentOptionCards]"
            >
              <div :class="styles.optionCardGroup">
                <ProjectCreateModeCard
                  v-bind="optionCardGroupedSurface"
                  selection-control="checkbox"
                  expand-style="embeddedPanel"
                  :title="ui('In-app notification')"
                  :description="''"
                  :selected="localDraft.riskAlertRecipientKeys.includes(RISK_ALERT_IN_APP)"
                  @select="toggleRiskAlertRecipientKey(RISK_ALERT_IN_APP)"
                >
                  <RiskControlAutoRuleRecipientPicker
                    :model-value="localDraft.riskAlertInAppRecipientIds"
                    @update:model-value="
                      (value) => patchDraft({ riskAlertInAppRecipientIds: value })
                    "
                  />
                </ProjectCreateModeCard>
                <ProjectCreateModeCard
                  v-bind="optionCardGroupedSurface"
                  selection-control="checkbox"
                  expand-style="embeddedPanel"
                  :title="ui('Email notification')"
                  :description="''"
                  :selected="localDraft.riskAlertRecipientKeys.includes(RISK_ALERT_EMAIL)"
                  @select="toggleRiskAlertRecipientKey(RISK_ALERT_EMAIL)"
                >
                  <RiskControlAutoRuleRecipientPicker
                    :model-value="localDraft.riskAlertEmailTeamMemberIds"
                    @update:model-value="
                      (value) => patchDraft({ riskAlertEmailTeamMemberIds: value })
                    "
                  />
                </ProjectCreateModeCard>
              </div>
            </div>
          </section>

    <p :class="styles.formFootnote">
      <span :class="styles.formFootnoteIcon" aria-hidden="true">
        <EgIcon name="eds-aml-warning-fill" size="sm" fit fill-tone="primary" />
      </span>
      {{ ui(autoRuleFormFootnoteKey) }}
    </p>

  </div>
</template>
