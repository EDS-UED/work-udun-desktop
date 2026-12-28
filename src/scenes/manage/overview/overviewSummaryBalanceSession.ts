import { computed, ref } from 'vue';
import { formatGroupedTrimmedAmount } from '@/utils/formatGroupedDisplay';
import { flushUserCreatedDataSync } from '@/utils/appUserCreatedDataSync';

export const INITIAL_TEAM_BALANCE_USD = 128_430.52;
export const INITIAL_GAS_BALANCE_USD = 297_252.25;

// @state user-data manage.overview
const teamBalanceUsd = ref(INITIAL_TEAM_BALANCE_USD);
// @state user-data manage.overview
const gasBalanceUsd = ref(INITIAL_GAS_BALANCE_USD);

/** 概览法币（USD）以分为单位运算，避免 JS 浮点污染展示。 */
function roundUsdCents(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

function formatOverviewSummaryFiatUsd(amount: number): string {
  return `$${formatGroupedTrimmedAmount(roundUsdCents(amount).toFixed(2))}`;
}

export function overviewTeamAvailableUsd(): number {
  return roundUsdCents(teamBalanceUsd.value);
}

export function applyOverviewAccountTransferSettled(amountUsd: number) {
  const amount = roundUsdCents(amountUsd);
  if (amount <= 0) return;
  teamBalanceUsd.value = roundUsdCents(Math.max(0, teamBalanceUsd.value - amount));
  gasBalanceUsd.value = roundUsdCents(gasBalanceUsd.value + amount);
  flushUserCreatedDataSync();
}

export function exportOverviewSummaryBalanceState() {
  return {
    teamBalanceUsd: teamBalanceUsd.value,
    gasBalanceUsd: gasBalanceUsd.value,
  };
}

export function importOverviewSummaryBalanceState(state: {
  teamBalanceUsd?: number;
  gasBalanceUsd?: number;
}) {
  teamBalanceUsd.value =
    typeof state.teamBalanceUsd === 'number' && Number.isFinite(state.teamBalanceUsd)
      ? roundUsdCents(state.teamBalanceUsd)
      : INITIAL_TEAM_BALANCE_USD;
  gasBalanceUsd.value =
    typeof state.gasBalanceUsd === 'number' && Number.isFinite(state.gasBalanceUsd)
      ? roundUsdCents(state.gasBalanceUsd)
      : INITIAL_GAS_BALANCE_USD;
}

export function clearOverviewSummaryBalances() {
  teamBalanceUsd.value = INITIAL_TEAM_BALANCE_USD;
  gasBalanceUsd.value = INITIAL_GAS_BALANCE_USD;
}

export function useOverviewSummaryBalanceDisplay() {
  const teamSummaryAmount = computed(() => formatOverviewSummaryFiatUsd(teamBalanceUsd.value));
  const gasSummaryAmount = computed(() => formatOverviewSummaryFiatUsd(gasBalanceUsd.value));
  return {
    teamSummaryAmount,
    gasSummaryAmount,
    applyOverviewAccountTransferSettled,
  };
}
