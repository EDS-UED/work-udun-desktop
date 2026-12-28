import { definePersistedState, parseBoolean, parseRecord } from '@/utils/definePersistedState';

/** 支付引擎 / WaaS 规则列表「状态」开关的用户覆盖（`${menuItem}:${rowId}` → 启用）；无覆盖沿用行种子。 */
export const waasRuleEnabledOverrides = definePersistedState<Record<string, boolean>>({
  id: 'waas.rule-enabled-overrides',
  tier: 'user-data',
  defaults: () => ({}),
  parse: parseRecord(parseBoolean),
});
