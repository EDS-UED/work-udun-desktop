import { definePersistedState } from '@/utils/definePersistedState';
import { parseCurrencyNetworkSelection } from '@/scenes/shared/parseCurrencyNetworkSelection';
import {
  normalizeWalletAddressCurrencySelection,
  WALLET_ADDRESS_DEFAULT_SELECTION,
  type WalletAddressCurrencySelection,
} from './walletAddressCurrencyPickerData';

const selection = definePersistedState<WalletAddressCurrencySelection>({
  id: 'wallet.address-currency-selection',
  tier: 'preference',
  defaults: () => ({ ...WALLET_ADDRESS_DEFAULT_SELECTION }),
  parse: (raw) => {
    const parsed = parseCurrencyNetworkSelection<WalletAddressCurrencySelection>(raw);
    return parsed ? normalizeWalletAddressCurrencySelection(parsed) : undefined;
  },
});

export function useWalletAddressCurrencySelection() {
  function setSelection(next: WalletAddressCurrencySelection) {
    selection.value = normalizeWalletAddressCurrencySelection(next);
  }

  return {
    selection,
    setSelection,
  };
}
