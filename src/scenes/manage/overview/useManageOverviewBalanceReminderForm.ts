import { computed, ref } from 'vue';
import { createOverviewBalanceReminderFormState } from './overviewBalanceReminderSkidData';
import {
  cloneOverviewBalanceReminderFormState,
  overviewBalanceReminderReminderSettingsEqual,
} from './overviewBalanceReminderFormCompare';
import { saveBalanceReminderForm, savedBalanceReminderForm } from './manageOverviewSessionStore';

export function useManageOverviewBalanceReminderForm() {
  const form = ref(cloneOverviewBalanceReminderFormState(savedBalanceReminderForm.value));

  const saveEnabled = computed(() => {
    if (!form.value.featureEnabled) return false;
    return !overviewBalanceReminderReminderSettingsEqual(
      form.value,
      savedBalanceReminderForm.value,
    );
  });

  function persistSave(): boolean {
    if (!saveEnabled.value) return false;
    saveBalanceReminderForm(form.value);
    return true;
  }

  function resetForm() {
    const next = createOverviewBalanceReminderFormState();
    form.value = cloneOverviewBalanceReminderFormState(next);
    saveBalanceReminderForm(next);
  }

  return {
    form,
    saveEnabled,
    persistSave,
    resetForm,
  };
}