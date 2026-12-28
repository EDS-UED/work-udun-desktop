<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { EgIcon, EgPopover, EgTooltip, EgTooltipPanel } from '@eds/desktop-components';
import { resetAllUserCreatedData } from '@/scenes/shared/userCreatedData/hydrateUserCreatedDataModules';
import { markShellDebugUiInteraction } from './installShellDebugFloatLayerGuard';
import { useBusinessAnchoredLayerBlocksDevIdleHint } from './useBusinessAnchoredLayerBlocksDevIdleHint';
import styles from './ShellDebugClearDataCapsule.module.css';

const HINT_POPOVER_EST_WIDTH = 220;
const BOUNDARY_MARGIN = 8;

type PopoverAlign = 'center' | 'end';

const triggerRef = ref<HTMLElement | null>(null);
const hintPopoverAlign = ref<PopoverAlign>('end');
const businessAnchoredLayerBlocksHint = useBusinessAnchoredLayerBlocksDevIdleHint();

function syncPopoverAlign() {
  const metrics = triggerRef.value?.querySelector('[data-eds-trigger-metrics]');
  if (!(metrics instanceof HTMLElement)) return;
  const rect = metrics.getBoundingClientRect();
  const endAlignedLeft = rect.right - HINT_POPOVER_EST_WIDTH;
  hintPopoverAlign.value =
    endAlignedLeft >= BOUNDARY_MARGIN && rect.right <= window.innerWidth - BOUNDARY_MARGIN
      ? 'end'
      : 'center';
}

function onLauncherPointerDown(event: PointerEvent) {
  event.stopPropagation();
  markShellDebugUiInteraction(400);
}

/** 清空 envelope + 内存后整页重载，确保运行时缓存一并回到种子。 */
function onClearClick() {
  markShellDebugUiInteraction(400);
  resetAllUserCreatedData();
  window.location.reload();
}

onMounted(syncPopoverAlign);
</script>

<template>
  <div ref="triggerRef" @pointerenter="markShellDebugUiInteraction(800)">
    <EgTooltip
      v-if="!businessAnchoredLayerBlocksHint"
      placement="top"
      :align="hintPopoverAlign"
      trigger="hover"
      :wrap-tooltip="false"
      :close-on-scroll="false"
      teleport-to="body"
      boundary-selector="body"
    >
      <span data-eds-trigger-metrics :class="styles.triggerMetrics">
        <EgTooltipPanel
          :class="styles.launcherShell"
          panel-kind="popup"
          panel-radius="radius-full"
          width-mode="adaptive"
          height-mode="adaptive"
          :scrollable="false"
        >
          <button
            type="button"
            :class="styles.launcherButton"
            aria-label="Clear user-created data"
            @pointerdown.stop="onLauncherPointerDown"
            @click.stop.prevent="onClearClick"
          >
            <span :class="styles.launcherIcon" aria-hidden="true">
              <EgIcon name="eds-clear" size="sm" />
            </span>
            <span :class="styles.launcherLabel">Clean</span>
          </button>
        </EgTooltipPanel>
      </span>

      <template #content>
        <EgPopover
          placement="top"
          :align="hintPopoverAlign"
          width-mode="adaptive"
          height-mode="adaptive"
        >
          <div class="shell-debug-dev-inspect-hint">
            <ul :class="styles.hintEntry">
              <li :class="styles.hintEntryLine">你生产的数据将持续 6 小时</li>
              <li :class="styles.hintEntryLine">清理后将删除你生产的全部数据</li>
            </ul>
          </div>
        </EgPopover>
      </template>
    </EgTooltip>

    <span v-else data-eds-trigger-metrics :class="styles.triggerMetrics">
      <EgTooltipPanel
        :class="styles.launcherShell"
        panel-kind="popup"
        panel-radius="radius-full"
        width-mode="adaptive"
        height-mode="adaptive"
        :scrollable="false"
      >
        <button
          type="button"
          :class="styles.launcherButton"
          aria-label="Clear user-created data"
          @pointerdown.stop="onLauncherPointerDown"
          @click.stop.prevent="onClearClick"
        >
          <span :class="styles.launcherIcon" aria-hidden="true">
            <EgIcon name="eds-clear" size="sm" />
          </span>
          <span :class="styles.launcherLabel">Clean</span>
        </button>
      </EgTooltipPanel>
    </span>
  </div>
</template>
