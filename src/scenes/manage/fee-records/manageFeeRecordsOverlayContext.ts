import { shallowRef, type Ref } from 'vue';
import type { FeeRecordRow } from './feeRecordTypes';

export type ManageFeeRecordsOverlaySurface = {
  detailOpen: Ref<boolean>;
  detailRow: Ref<FeeRecordRow | null>;
};

// @state runtime — 宿主注册表
export const manageFeeRecordsOverlayRegistry = shallowRef<ManageFeeRecordsOverlaySurface | null>(
  null,
);

export function registerManageFeeRecordsOverlay(surface: ManageFeeRecordsOverlaySurface | null) {
  manageFeeRecordsOverlayRegistry.value = surface;
}
