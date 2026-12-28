<script setup lang="ts">
import { computed, ref, useSlots, watch } from 'vue';
import {
  EgButton,
  EgDivider,
  EgLayout,
  EgToolBar,
} from '@eds/desktop-components';
import comboActionStyles from '@eds/desktop-components/molecules/combo/ComboAction.module.css';
import { useAppI18n } from '@/composables/useAppI18n';
import { useScrollChromeScrim } from '@/scenes/tasks/shared/useScrollChromeScrim';
import LayoutChromeConfigFormPageConfirmPopoverActions from './LayoutChromeConfigFormPageConfirmPopoverActions.vue';
import styles from './layoutChromeConfigFormPage.shared.module.css';

const props = defineProps<{
  title: string;
  confirmLabel: string;
  canSubmit: boolean;
  /** 正文高度变化时触发 scrim 重算（如切换收款/出款）。 */
  contentRevision?: string;
  /** 设置后对「确定」使用 EgConfirmPopover 二次确认（如 AML 手动查询）。 */
  confirmPopoverTitle?: string;
  confirmPopoverMessage?: string;
}>();

const emit = defineEmits<{
  back: [];
  cancel: [];
  confirm: [];
}>();

const { ui } = useAppI18n();
const slots = useSlots();

const scrollRef = ref<HTMLElement | null>(null);
const contentRef = ref<HTMLElement | null>(null);

const { canScroll, topScrim, bottomScrim, update } = useScrollChromeScrim(scrollRef, {
  contentRef,
});

const toolbarScrimActive = computed(() => canScroll.value && topScrim.value);
const paginerScrimActive = computed(() => canScroll.value && bottomScrim.value);

const usesConfirmPopover = computed(
  () => Boolean(props.confirmPopoverMessage?.trim()) || Boolean(slots.confirmPopoverActions),
);

const confirmPopoverTitleResolved = computed(
  () => props.confirmPopoverTitle?.trim() || ui('Warm reminder'),
);

function onConfirm() {
  if (!props.canSubmit) return;
  emit('confirm');
}

watch(
  () => props.contentRevision,
  () => {
    update();
  },
);

watch(canScroll, () => {
  update();
});
</script>

<template>
  <div class="desktopTokens" :class="[styles.page, styles.pageEmbedded]">
    <div :class="styles.pageShell">
      <EgLayout
        type="empty"
        :show-toolbar="true"
        :show-paginer="canScroll"
        :class="styles.configFormLayout"
      >
        <template #toolbar>
          <EgToolBar
            :title="title"
            :show-back="true"
            :show-operation="false"
            :show-divider="toolbarScrimActive"
            :frosted="toolbarScrimActive"
            @back="emit('back')"
          />
        </template>

        <div ref="scrollRef" :class="styles.configFormScrollHost">
          <div ref="contentRef" :class="styles.configFormScrollContent">
            <slot />
          </div>
        </div>

        <template v-if="canScroll" #paginer>
          <footer
            v-if="usesConfirmPopover"
            class="eds-combo-page-button"
            :class="[
              comboActionStyles.pageChromeRoot,
              comboActionStyles.pageRootAlignStart,
            ]"
          >
            <EgDivider
              :class="[comboActionStyles.divider, comboActionStyles.dividerAnimated]"
              type="module"
              direction="horizontal"
            />
            <div
              :class="[
                comboActionStyles.pageChromeFrosted,
                paginerScrimActive
                  ? 'eds-frosted-page-chrome'
                  : comboActionStyles.pageChromeRest,
              ]"
            >
              <div
                :class="[
                  comboActionStyles.pageActions,
                  comboActionStyles.pageActionsInChrome,
                  comboActionStyles.pageActionsLeft,
                ]"
              >
                <div :class="comboActionStyles.pageActionsGroup">
                  <slot
                    v-if="slots.confirmPopoverActions"
                    name="confirmPopoverActions"
                    :confirm-label="confirmLabel"
                    :cancel-label="ui('Cancel')"
                    :popover-title="confirmPopoverTitleResolved"
                    :can-submit="canSubmit"
                  />
                  <LayoutChromeConfigFormPageConfirmPopoverActions
                    v-else
                    tone="brand"
                    :confirm-disabled="!canSubmit"
                    :confirm-label="confirmLabel"
                    :cancel-label="ui('Cancel')"
                    :popover-title="confirmPopoverTitleResolved"
                    :popover-message="confirmPopoverMessage!"
                    @confirm="onConfirm"
                    @cancel="emit('cancel')"
                  />
                </div>
              </div>
            </div>
          </footer>
          <footer
            v-else
            class="eds-combo-page-button"
            :class="[
              comboActionStyles.pageChromeRoot,
              comboActionStyles.pageRootAlignStart,
            ]"
          >
            <EgDivider
              :class="[comboActionStyles.divider, comboActionStyles.dividerAnimated]"
              type="module"
              direction="horizontal"
            />
            <div
              :class="[
                comboActionStyles.pageChromeFrosted,
                paginerScrimActive
                  ? 'eds-frosted-page-chrome'
                  : comboActionStyles.pageChromeRest,
              ]"
            >
              <div
                :class="[
                  comboActionStyles.pageActions,
                  comboActionStyles.pageActionsInChrome,
                  comboActionStyles.pageActionsLeft,
                ]"
              >
                <div :class="comboActionStyles.pageActionsGroup">
                  <EgButton
                    tone="brand"
                    variant="solid"
                    size="md"
                    :disabled="!canSubmit"
                    @click="onConfirm"
                  >
                    {{ confirmLabel }}
                  </EgButton>
                  <EgButton
                    tone="brand"
                    variant="text"
                    size="md"
                    @click="emit('cancel')"
                  >
                    {{ ui('Cancel') }}
                  </EgButton>
                </div>
              </div>
            </div>
          </footer>
        </template>
      </EgLayout>

      <div v-if="!canScroll" :class="styles.pageFooter">
        <div
          v-if="usesConfirmPopover"
          :class="[
            comboActionStyles.pageRoot,
            comboActionStyles.pageRootAlignStart,
          ]"
        >
          <EgDivider
            :class="[comboActionStyles.divider, comboActionStyles.dividerAnimated]"
            type="module"
            direction="horizontal"
          />
          <div
            :class="[
              comboActionStyles.pageActions,
              comboActionStyles.pageActionsLeft,
            ]"
          >
            <div :class="comboActionStyles.pageActionsGroup">
              <slot
                v-if="slots.confirmPopoverActions"
                name="confirmPopoverActions"
                :confirm-label="confirmLabel"
                :cancel-label="ui('Cancel')"
                :popover-title="confirmPopoverTitleResolved"
                :can-submit="canSubmit"
              />
              <LayoutChromeConfigFormPageConfirmPopoverActions
                v-else
                tone="brand"
                :confirm-disabled="!canSubmit"
                :confirm-label="confirmLabel"
                :cancel-label="ui('Cancel')"
                :popover-title="confirmPopoverTitleResolved"
                :popover-message="confirmPopoverMessage!"
                @confirm="onConfirm"
                @cancel="emit('cancel')"
              />
            </div>
          </div>
        </div>
        <div
          v-else
          :class="[
            comboActionStyles.pageRoot,
            comboActionStyles.pageRootAlignStart,
          ]"
        >
          <EgDivider
            :class="[comboActionStyles.divider, comboActionStyles.dividerAnimated]"
            type="module"
            direction="horizontal"
          />
          <div
            :class="[
              comboActionStyles.pageActions,
              comboActionStyles.pageActionsLeft,
            ]"
          >
            <div :class="comboActionStyles.pageActionsGroup">
              <EgButton
                tone="brand"
                variant="solid"
                size="md"
                :disabled="!canSubmit"
                @click="onConfirm"
              >
                {{ confirmLabel }}
              </EgButton>
              <EgButton
                tone="brand"
                variant="text"
                size="md"
                @click="emit('cancel')"
              >
                {{ ui('Cancel') }}
              </EgButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
