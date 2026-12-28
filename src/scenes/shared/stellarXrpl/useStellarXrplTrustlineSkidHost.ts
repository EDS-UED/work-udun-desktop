import { computed, onBeforeUnmount, toValue, watch, type MaybeRefOrGetter } from 'vue';
import { useStellarXrplOverlayFlow } from './useStellarXrplOverlayFlow';

type StellarXrplTrustlineSkidHostOptions = {
  /** 为 false 时关 Skid 并清 trustline 会话（如支付引擎切出地址列表）。默认恒 true。 */
  enabled?: MaybeRefOrGetter<boolean>;
};

/** 建立资产信任 Skid · `v-model:show-skid`；离页 / `enabled` 变 false 时清会话。 */
export function useStellarXrplTrustlineSkidHost(
  options: StellarXrplTrustlineSkidHostOptions = {},
) {
  const flow = useStellarXrplOverlayFlow();

  function clearTrustlineSessionIfOpen() {
    if (flow.session.value?.kind === 'trustline') {
      flow.clearSession();
    }
  }

  const stellarTrustlineSkidOpen = computed({
    get: () => {
      const enabled = options.enabled === undefined ? true : toValue(options.enabled);
      return enabled && flow.session.value?.kind === 'trustline';
    },
    set: (open: boolean) => {
      if (!open) flow.clearSession();
    },
  });

  function closeStellarTrustlineSkid() {
    stellarTrustlineSkidOpen.value = false;
  }

  if (options.enabled !== undefined) {
    watch(
      () => toValue(options.enabled!),
      (enabled) => {
        if (!enabled) clearTrustlineSessionIfOpen();
      },
    );
  }

  onBeforeUnmount(() => {
    clearTrustlineSessionIfOpen();
  });

  return { stellarXrplFlow: flow, stellarTrustlineSkidOpen, closeStellarTrustlineSkid };
}