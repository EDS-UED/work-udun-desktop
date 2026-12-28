import { computed, type Ref } from 'vue';
import {
  getUdunModuleMenuGroups,
  type ModuleMenuPresetGroup,
  type UdunModuleMenuBusinessTitle,
} from '@eds/desktop-components';
import { useUdunApprovalModuleMenuGroups } from '@/scenes/tasks/useUdunApprovalModuleMenuGroups';

export function useUdunShellModuleMenuGroups(
  activeUdunNavModule: Ref<UdunModuleMenuBusinessTitle>,
) {
  const approvalGroups = useUdunApprovalModuleMenuGroups();

  return computed((): ModuleMenuPresetGroup[] | undefined => {
    const nav = activeUdunNavModule.value;
    if (nav === 'Bill') return undefined;
    if (nav === 'Approval') return approvalGroups.value;
    return getUdunModuleMenuGroups(nav);
  });
}