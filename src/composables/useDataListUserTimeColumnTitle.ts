import { computed, type ComputedRef } from 'vue';
import { useAppI18n } from '@/composables/useAppI18n';
import { formatDataListTimeColumnTitle } from '@/scenes/shared/dataListTimeLabelKeys';
import { useAppUserTimezoneSelection } from '@/scenes/shared/appUserTimezoneSession';

/** 全局 DataList / DataGrid 时间列头：catalog 基词（不追加时区 offset）。 */
export function useDataListUserTimeColumnTitle(catalogBaseKey = 'Time'): ComputedRef<string> {
  const { ui, locale } = useAppI18n();
  const { offsetLabel, selectedIndex } = useAppUserTimezoneSelection();
  return computed(() => {
    void locale.value;
    void selectedIndex.value;
    return formatDataListTimeColumnTitle(ui, catalogBaseKey, offsetLabel.value);
  });
}
