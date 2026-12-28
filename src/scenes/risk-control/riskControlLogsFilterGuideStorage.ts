import { ref } from 'vue';
import { definePersistedState, parseBoolean } from '@/utils/definePersistedState';

const filterGuideSeen = definePersistedState<boolean>({
  id: 'risk-control-logs-filter-guide-seen',
  tier: 'preference',
  defaults: () => false,
  parse: parseBoolean,
  legacyLocalStorageKeys: ['udun-risk-control-logs-filter-guide-seen'],
});

// @state runtime — QA「重置日志筛选引导」递增后，日志页重新尝试 auto-open
export const riskControlLogsFilterGuideReplayNonce = ref(0);

export function hasSeenRiskControlLogsFilterGuide(): boolean {
  return filterGuideSeen.value;
}

export function markRiskControlLogsFilterGuideSeen(): void {
  filterGuideSeen.value = true;
}

export function clearRiskControlLogsFilterGuideSeen(): void {
  filterGuideSeen.value = false;
}

export function requestRiskControlLogsFilterGuideReplay(): void {
  clearRiskControlLogsFilterGuideSeen();
  riskControlLogsFilterGuideReplayNonce.value += 1;
}
