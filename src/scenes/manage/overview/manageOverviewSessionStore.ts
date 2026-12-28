import { ref } from 'vue';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';
import {
  createOverviewBalanceReminderFormState,
  type OverviewBalanceReminderFormState,
} from './overviewBalanceReminderSkidData';
import {
  cloneOverviewBalanceReminderFormState,
  overviewBalanceReminderReminderSettingsEqual,
} from './overviewBalanceReminderFormCompare';

const DEFAULT_GAS_PROXY_PAYMENT_BY_KEY: Record<string, boolean> = {
  trx: true,
  eth: false,
  bnb: true,
  pol: false,
  sol: false,
};

// @state user-data manage.overview
export const gasProxyPaymentByKey = ref<Record<string, boolean>>({
  ...DEFAULT_GAS_PROXY_PAYMENT_BY_KEY,
});

/** 余额提醒 · 用户已保存的设置（Skid 表单从此初始化）。 */
// @state user-data manage.overview
export const savedBalanceReminderForm = ref<OverviewBalanceReminderFormState>(
  createOverviewBalanceReminderFormState(),
);

export function setGasProxyPaymentForAccount(accountKey: string, enabled: boolean) {
  gasProxyPaymentByKey.value = {
    ...gasProxyPaymentByKey.value,
    [accountKey]: enabled,
  };
  flushUserCreatedDataSync();
}

export function saveBalanceReminderForm(form: OverviewBalanceReminderFormState) {
  savedBalanceReminderForm.value = cloneOverviewBalanceReminderFormState(form);
  flushUserCreatedDataSync();
}

export type ManageOverviewSessionPersistedState = {
  gasProxyPaymentByKey?: Record<string, boolean>;
  balanceReminderForm?: OverviewBalanceReminderFormState;
};

export function exportManageOverviewSessionState(): ManageOverviewSessionPersistedState {
  const state: ManageOverviewSessionPersistedState = {};
  if (JSON.stringify(gasProxyPaymentByKey.value) !== JSON.stringify(DEFAULT_GAS_PROXY_PAYMENT_BY_KEY)) {
    state.gasProxyPaymentByKey = { ...gasProxyPaymentByKey.value };
  }
  const defaults = createOverviewBalanceReminderFormState();
  if (
    savedBalanceReminderForm.value.featureEnabled !== defaults.featureEnabled
    || !overviewBalanceReminderReminderSettingsEqual(savedBalanceReminderForm.value, defaults)
  ) {
    state.balanceReminderForm = cloneOverviewBalanceReminderFormState(savedBalanceReminderForm.value);
  }
  return state;
}

export function importManageOverviewSessionState(state: ManageOverviewSessionPersistedState | undefined) {
  gasProxyPaymentByKey.value = {
    ...DEFAULT_GAS_PROXY_PAYMENT_BY_KEY,
    ...(state?.gasProxyPaymentByKey ?? {}),
  };
  savedBalanceReminderForm.value = state?.balanceReminderForm
    ? cloneOverviewBalanceReminderFormState(state.balanceReminderForm)
    : createOverviewBalanceReminderFormState();
}

export function clearManageOverviewSessionState() {
  importManageOverviewSessionState(undefined);
}