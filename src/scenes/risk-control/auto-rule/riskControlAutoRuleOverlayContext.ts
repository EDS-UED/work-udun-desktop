import { shallowRef } from 'vue';
import type { useRiskControlAutoRuleFlow } from './useRiskControlAutoRuleFlow';

export type RiskControlAutoRuleOverlaySurface = ReturnType<
  typeof useRiskControlAutoRuleFlow
>['overlaySurface'];

// @state runtime — 宿主注册表
export const riskControlAutoRuleOverlayRegistry =
  shallowRef<RiskControlAutoRuleOverlaySurface | null>(null);

export function registerRiskControlAutoRuleOverlay(
  surface: RiskControlAutoRuleOverlaySurface | null,
) {
  riskControlAutoRuleOverlayRegistry.value = surface;
}
