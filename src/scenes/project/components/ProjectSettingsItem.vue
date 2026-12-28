<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { EgIcon } from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import { useCopyableValue } from '@/composables/useCopyableValue';
import DetailValueActionIcon from '@/scenes/tasks/shared/DetailValueActionIcon.vue';
import styles from './ProjectSettingsItem.module.css';

const props = withDefaults(
  defineProps<{
    label?: string;
    value?: string;
    copyValue?: string;
    interactive?: boolean;
    showChevron?: boolean;
    reserveActionsSpace?: boolean;
    showValueCopy?: boolean;
    /** inline：标签与值左右排列（钱包设置等）。 */
    labelLayout?: 'stacked' | 'inline';
  }>(),
  {
    label: '',
    value: undefined,
    copyValue: undefined,
    interactive: false,
    showChevron: true,
    reserveActionsSpace: true,
    showValueCopy: false,
    labelLayout: 'stacked',
  },
);

const emit = defineEmits<{
  click: [];
}>();

const { ui } = useAppI18n();
const { copied, copyValue } = useCopyableValue();
const slots = useSlots();

const showActionsRegion = computed(
  () => props.reserveActionsSpace || Boolean(slots.actions) || (props.interactive && props.showChevron),
);

const inlineActionsPushEnd = computed(
  () => props.labelLayout === 'inline' && !slots.value,
);

const textToCopy = computed(() => props.copyValue ?? props.value);
const rowCopyable = computed(() => Boolean(props.showValueCopy && textToCopy.value));

async function onCopyValue(event?: MouseEvent) {
  if (!textToCopy.value) return;
  await copyValue(textToCopy.value, event);
}

function onRootClick(event: MouseEvent) {
  if (rowCopyable.value) {
    void onCopyValue(event);
    return;
  }
  if (props.interactive) emit('click');
}

function onRootKeydown(event: KeyboardEvent) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  if (rowCopyable.value) {
    void onCopyValue();
    return;
  }
  if (props.interactive) emit('click');
}
</script>

<template>
  <div
    v-if="labelLayout === 'inline'"
    :class="[
      styles.root,
      styles.rootInline,
      interactive && !rowCopyable && styles.rootInteractive,
    ]"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? 0 : undefined"
    @click="onRootClick"
    @keydown="onRootKeydown"
  >
    <div v-if="$slots.label" :class="inlineActionsPushEnd && styles.labelInlineGrow">
      <slot name="label" />
    </div>
    <span
      v-else-if="label"
      :class="[styles.labelInline, inlineActionsPushEnd && styles.labelInlineGrow]"
    >
      {{ label }}
    </span>
    <div v-if="$slots.value" :class="styles.inlineValue">
      <slot name="value" />
    </div>
    <div
      v-if="$slots.actions || (interactive && showChevron)"
      :class="[styles.inlineActionsCluster, styles.actions]"
      @click.stop
    >
      <slot name="actions" />
      <EgIcon
        v-if="interactive && showChevron"
        :class="styles.chevron"
        name="eds-arrow-right-mini-ios"
        size="md"
        aria-hidden="true"
      />
    </div>
    <div
      v-else-if="showActionsRegion"
      :class="[styles.actions, styles.actionsEmpty]"
      aria-hidden="true"
    />
  </div>

  <div v-else :class="styles.itemShell">
    <div
      :class="[
        styles.root,
        interactive && !rowCopyable && styles.rootInteractive,
        rowCopyable && styles.rootCopyable,
      ]"
      :data-project-settings-copy="rowCopyable ? '' : undefined"
      :role="rowCopyable || interactive ? 'button' : undefined"
      :tabindex="rowCopyable || interactive ? 0 : undefined"
      @click="onRootClick"
      @keydown="onRootKeydown"
    >
      <div :class="styles.dataCombo">
        <span v-if="label" :class="styles.label">{{ label }}</span>
        <div :class="styles.valueRow">
          <slot name="value">
            <span v-if="value" :class="styles.valueRaw">
              <span :class="styles.valueText">{{ value }}</span>
              <span
                v-if="showValueCopy"
                :class="[styles.copyButton, copied && styles.copyButtonCopied]"
                @click.stop
              >
                <DetailValueActionIcon
                  :label="ui('Copy')"
                  :icon="copied ? 'eds-enable-fill' : 'eds-copy'"
                  boundary-selector=".app-preview"
                  @click="onCopyValue($event)"
                />
              </span>
            </span>
          </slot>
        </div>
      </div>
      <div
        v-if="showActionsRegion"
        :class="[styles.actions, !($slots.actions || (interactive && showChevron)) && styles.actionsEmpty]"
        @click.stop
      >
        <slot name="actions" />
        <EgIcon
          v-if="interactive && showChevron"
          :class="styles.chevron"
          name="eds-arrow-right-mini-ios"
          size="md"
        />
      </div>
    </div>
  </div>
</template>
