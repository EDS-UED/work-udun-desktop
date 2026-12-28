import { computed } from 'vue';
import {
  getUdunModuleMenuGroups,
  type ModuleMenuPresetGroup,
  type ModuleMenuPresetItem,
} from '@eds/desktop-components';
import { formatModuleMenuBadgeCount } from '@/scenes/tasks/approval/formatModuleMenuBadgeCount';
import { tasksModuleMenuDataVolumes } from '@/scenes/tasks/tasksModuleMenuDataVolume';

function withGroupBadge(item: ModuleMenuPresetItem, count: number): ModuleMenuPresetItem {
  const message = formatModuleMenuBadgeCount(count);
  if (count <= 0) {
    return {
      ...item,
      message,
      messageType: 'subtle',
      focusBackground: 'inherit',
    };
  }
  return {
    ...item,
    message,
    messageType: 'danger',
    focusBackground: 'same-white',
  };
}

function patchApprovalGroup(
  group: ModuleMenuPresetGroup,
  volumes: { Approval: number; Signing: number },
): ModuleMenuPresetGroup {
  const title = group.title;
  if (title === 'Pending Approval') {
    return {
      ...group,
      items: group.items.map((item) =>
        withGroupBadge(item, volumes.Approval),
      ),
    };
  }
  if (title === 'Pending Signature') {
    return {
      ...group,
      items: group.items.map((item) =>
        withGroupBadge(item, volumes.Signing),
      ),
    };
  }
  return group;
}

/** UDun Approval 二级菜单 + 待办角标（对齐 EgUdunModuleMenu preset）。 */
export function useUdunApprovalModuleMenuGroups() {
  return computed<ModuleMenuPresetGroup[]>(() => {
    void tasksModuleMenuDataVolumes.value;
    const base = getUdunModuleMenuGroups('Approval');
    return base.map((group) => patchApprovalGroup(group, tasksModuleMenuDataVolumes.value));
  });
}