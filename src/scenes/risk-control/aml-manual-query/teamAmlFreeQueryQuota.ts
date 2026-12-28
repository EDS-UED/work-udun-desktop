import { definePersistedState } from '@/utils/definePersistedState';

/** 与团队订阅 mock「AML 剩余查询次数」默认可用额度对齐。 */
export const TEAM_AML_FREE_REMAINING_QUERIES_DEFAULT = 500;

/** 免费次数用尽后，单次手动查询从团队账户扣费展示（确认 Popover）。 */
export const AML_MANUAL_QUERY_PAID_FEE_WHEN_NO_FREE_DISPLAY = '$5';

function parseNonNegativeInt(raw: unknown): number | undefined {
  const n = typeof raw === 'string' ? Number.parseInt(raw, 10) : raw;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return undefined;
  return Math.trunc(n);
}

/** @state preference — 团队 AML 免费查询剩余次数（mock）。 */
export const teamAmlFreeRemainingQueries = definePersistedState({
  id: 'team-aml-free-remaining-queries',
  tier: 'preference',
  defaults: () => TEAM_AML_FREE_REMAINING_QUERIES_DEFAULT,
  parse: parseNonNegativeInt,
});

export function resolveAmlManualQueryUsesFreeQuota(): boolean {
  return teamAmlFreeRemainingQueries.value > 0;
}