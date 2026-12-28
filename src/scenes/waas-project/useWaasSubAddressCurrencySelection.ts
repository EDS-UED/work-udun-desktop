import { definePersistedState } from '@/utils/definePersistedState';
import { parseCurrencyNetworkSelection } from '@/scenes/shared/parseCurrencyNetworkSelection';
import {
  normalizeWalletAddressCurrencySelection,
  WALLET_ADDRESS_DEFAULT_SELECTION,
} from '@/scenes/wallet/walletAddressCurrencyPickerData';
import type { WaasSubAddressCurrencySelection } from './waasSubAddressCurrencyPickerData';

const selection = definePersistedState<WaasSubAddressCurrencySelection>({
  id: 'waas.sub-address-currency-selection',
  tier: 'preference',
  defaults: () =>
    normalizeWalletAddressCurrencySelection({
      ...WALLET_ADDRESS_DEFAULT_SELECTION,
    }),
  parse: (raw) => {
    const parsed = parseCurrencyNetworkSelection<WaasSubAddressCurrencySelection>(raw);
    return parsed ? normalizeWalletAddressCurrencySelection(parsed) : undefined;
  },
});

export function useWaasSubAddressCurrencySelection() {
  function setSelection(next: WaasSubAddressCurrencySelection) {
    selection.value = normalizeWalletAddressCurrencySelection(next);
  }

  return {
    selection,
    setSelection,
  };
}
