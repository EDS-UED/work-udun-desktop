<script setup lang="ts">
import { computed } from 'vue';
import {
  EgDataGrid,
  type DataGridBatchAction,
  type DataGridColumn,
  type DataGridItem,
  type DataGridRowAction,
  type DataGridSortOrder,
} from '@eds/desktop-components';
import { useAppI18n } from '@/composables/useAppI18n';
import styles from './appSceneDataGrid.module.css';

const selectMode = defineModel<boolean>('selectMode', { default: false });

const props = withDefaults(
  defineProps<{
    columns: DataGridColumn[];
    rows: DataGridItem[];
    loading?: boolean;
    initing?: boolean;
    showActionColumn?: boolean;
    freezeIndexColumn?: boolean;
    freezeActionColumn?: boolean;
    moreActions?: DataGridRowAction[];
    batchActions?: DataGridBatchAction[];
    fill?: boolean;
    headerHeight?: number;
    rowHeight?: number;
  }>(),
  {
    loading: false,
    initing: false,
    showActionColumn: false,
    freezeIndexColumn: true,
    freezeActionColumn: undefined,
    moreActions: () => [],
    batchActions: () => [],
    fill: true,
  },
);

const emit = defineEmits<{
  'row-click': [row: DataGridItem, index: number];
  'action-more': [key: string, row: DataGridItem, index: number];
  'action-refresh': [row: DataGridItem, index: number];
  'sort-change': [key: string, order: Exclude<DataGridSortOrder, ''>];
  'pin-change': [key: string, pinned: boolean];
  'batch-action': [key: string, rows: DataGridItem[]];
  'update:selected-keys': [keys: string[]];
}>();

const { ui } = useAppI18n();

const resolvedFreezeActionColumn = computed(() =>
  props.freezeActionColumn ?? props.showActionColumn,
);

const gridColumns = computed((): DataGridColumn[] => {
  if (!props.showActionColumn) return props.columns;
  if (props.columns.some((column) => column.type === 'action')) return props.columns;
  return [
    ...props.columns,
    {
      key: 'action',
      label: ui('Action'),
      type: 'action',
      align: 'right',
      fixed: 'right',
    },
  ];
});
</script>

<template>
  <div :class="[styles.host, fill && styles.fill]">
    <EgDataGrid
      v-model:select-mode="selectMode"
      :columns="gridColumns"
      :rows="rows"
      :header-height="headerHeight"
      :row-height="rowHeight"
      :empty-text="ui('No data')"
      :loading="loading"
      :initing="initing"
      :initing-text="ui('Loading')"
      :show-action-column="showActionColumn"
      :freeze-index-column="freezeIndexColumn"
      :freeze-action-column="resolvedFreezeActionColumn"
      :more-actions="moreActions"
      :batch-actions="batchActions"
      :refresh-label="ui('Refresh')"
      :more-label="ui('More')"
      :pin-label="ui('Pin left')"
      :unpin-label="ui('Unpin')"
      :sort-asc-label="ui('Ascending')"
      :sort-desc-label="ui('Descending')"
      @row-click="(row, index) => emit('row-click', row, index)"
      @action-more="(key, row, index) => emit('action-more', key, row, index)"
      @action-refresh="(row, index) => emit('action-refresh', row, index)"
      @sort-change="(key, order) => emit('sort-change', key, order)"
      @pin-change="(key, pinned) => emit('pin-change', key, pinned)"
      @batch-action="(key, rows) => emit('batch-action', key, rows)"
      @update:selected-keys="emit('update:selected-keys', $event)"
    >
      <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
        <slot :name="slotName" v-bind="slotProps ?? {}" />
      </template>
    </EgDataGrid>
  </div>
</template>