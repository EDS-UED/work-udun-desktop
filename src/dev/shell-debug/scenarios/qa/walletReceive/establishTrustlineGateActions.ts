import { buildDefaultStellarXrplAddressContext } from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';
import { WALLET_RECEIVE_QA_PAIRS, walletReceiveQaApiRegistry } from '@/scenes/wallet/walletReceiveQaApi';
import { withWalletReceivePage } from './actions';

const USDT_STELLAR = WALLET_RECEIVE_QA_PAIRS.usdtStellar;
const STELLAR_DEPOSIT_DEMO =
  'GBCX26GDFNBEOL2O3UIXEF55AZKUWIUEYFWUWT8DNAF2CT7JYVK6G9F';

function applyUsdtStellarTrustlineReceiveScenario() {
  walletReceiveQaApiRegistry.value?.applyScenario({
    pair: USDT_STELLAR,
    depositAddress: STELLAR_DEPOSIT_DEMO,
    stellarXrplContext: buildDefaultStellarXrplAddressContext('USDT', 'Stellar', {
      activation: 'active',
      trustline: 'missing',
    }),
  });
}

export async function applyWalletReceiveUsdtStellarEstablishTrustlineNoPermissionQa() {
  await withWalletReceivePage(
    () => applyUsdtStellarTrustlineReceiveScenario(),
    { establishTrustlineGatePreset: 'noWalletSendPermission' },
  );
}

export async function applyWalletReceiveUsdtStellarEstablishTrustlineNoShardSelfQa() {
  await withWalletReceivePage(
    () => applyUsdtStellarTrustlineReceiveScenario(),
    { establishTrustlineGatePreset: 'noWalletShardSelfAuthorize' },
  );
}