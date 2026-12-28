import { shallowRef } from 'vue';
import type { useRiskControlAmlManualQueryFlow } from './useRiskControlAmlManualQueryFlow';

export type RiskControlAmlManualQueryOverlaySurface = ReturnType<
  typeof useRiskControlAmlManualQueryFlow
>['overlaySurface'] & {
  /** Shell Debug：预填地址查询表单以便展开提交确认 Popover。 */
  applyQaAddressQueryPreset?: () => void;
  /** Shell Debug：提交门禁（预填完成且可展开确认 Popover 时为 true）。 */
  getManualQueryCanSubmit?: () => boolean;
};

// @state runtime — 宿主注册表
export const riskControlAmlManualQueryOverlayRegistry =
  shallowRef<RiskControlAmlManualQueryOverlaySurface | null>(null);

export function registerRiskControlAmlManualQueryOverlay(
  surface: RiskControlAmlManualQueryOverlaySurface | null,
) {
  riskControlAmlManualQueryOverlayRegistry.value = surface;
}
