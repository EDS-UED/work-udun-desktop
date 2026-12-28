import {
  WALLET_SEND_QA_PAIRS,
  walletSendQaApiRegistry,
} from '@/scenes/wallet/walletSendQaApi';
import {
  listWalletSendRecipientAddressBookRows,
} from '@/scenes/wallet/walletSendRecipientPickerMockData';
import { withWalletSendPage } from './actions';

const USDT_STELLAR = WALLET_SEND_QA_PAIRS.usdtStellar;

function applyUsdtStellarSenderTrustlineScenario() {
  walletSendQaApiRegistry.value?.applyScenario({
    pair: USDT_STELLAR,
    senderRowIndex: 1,
    recipientAddress:
      listWalletSendRecipientAddressBookRows(
        USDT_STELLAR.currencyId,
        USDT_STELLAR.networkId,
      )[0]?.address ?? '',
    recipientAddressConfirmed: true,
    amount: '100',
  });
}

export async function applyWalletSendUsdtStellarEstablishTrustlineNoPermissionQa() {
  await withWalletSendPage(
    () => applyUsdtStellarSenderTrustlineScenario(),
    { establishTrustlineGatePreset: 'noWalletSendPermission' },
  );
}

export async function applyWalletSendUsdtStellarEstablishTrustlineNoShardCreatorQa() {
  await withWalletSendPage(
    () => applyUsdtStellarSenderTrustlineScenario(),
    { establishTrustlineGatePreset: 'noWalletShardNotifyCreator' },
  );
}

export async function applyWalletSendUsdtStellarEstablishTrustlineNoShardSelfQa() {
  await withWalletSendPage(
    () => applyUsdtStellarSenderTrustlineScenario(),
    { establishTrustlineGatePreset: 'noWalletShardSelfAuthorize' },
  );
}