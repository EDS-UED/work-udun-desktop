import { closeAllAnchoredTooltipsForShellDebugScenarioReset } from '../../../shellDebugScenarioAnchoredLayers';
import { clearQaLoadingTimeout } from '../../commonScenarioActions';
import {
  WALLET_SEND_QA_PAIRS,
  walletSendQaApiRegistry,
  type WalletSendQaScenario,
} from '@/scenes/wallet/walletSendQaApi';
import {
  WALLET_SEND_DEMO_AMOUNT,
  WALLET_SEND_DEMO_RECIPIENT,
} from '@/scenes/wallet/walletSendMockData';
import {
  listWalletSendRecipientAddressBookRows,
} from '@/scenes/wallet/walletSendRecipientPickerMockData';
import {
  applyEstablishTrustlineGatePreset,
  ESTABLISH_TRUSTLINE_GATE_PRESETS,
  resetEstablishTrustlineGateBaseline,
} from '@/scenes/shared/stellarXrpl/establishTrustlineGate';
import { demonstrateEstablishTrustlineGateOutcomeForQa } from '@/scenes/shared/stellarXrpl/establishTrustlineGateQaDemonstration';
import { navigateToWalletSend } from '../walletSendQaNavigation';
import { waitForShellDebugRegistry } from '../waitForShellDebugRegistry';

const USDT_STELLAR_CURRENCY_ID = WALLET_SEND_QA_PAIRS.usdtStellar.currencyId;
const USDT_STELLAR_NETWORK_ID = WALLET_SEND_QA_PAIRS.usdtStellar.networkId;
const XLM_STELLAR_PAIR = WALLET_SEND_QA_PAIRS.xlmStellar;

export function resetWalletSendQaBaseline() {
  clearQaLoadingTimeout();
  closeAllAnchoredTooltipsForShellDebugScenarioReset();
  walletSendQaApiRegistry.value?.resetWalletSendQaBaseline();
}

export type WithWalletSendPageOptions = {
  establishTrustlineGatePreset?: keyof typeof ESTABLISH_TRUSTLINE_GATE_PRESETS;
};

export async function withWalletSendPage(
  apply: () => void | Promise<void>,
  options?: WithWalletSendPageOptions,
) {
  resetWalletSendQaBaseline();
  if (!options?.establishTrustlineGatePreset) {
    resetEstablishTrustlineGateBaseline();
  }
  navigateToWalletSend();
  const api = await waitForShellDebugRegistry(walletSendQaApiRegistry);
  if (!api) return;
  api.resetWalletSendQaBaseline();
  await apply();
  if (options?.establishTrustlineGatePreset) {
    applyEstablishTrustlineGatePreset(options.establishTrustlineGatePreset);
    await demonstrateEstablishTrustlineGateOutcomeForQa();
  }
}

function resolveQaScenario(partial: WalletSendQaScenario): WalletSendQaScenario {
  return partial;
}

export async function applyWalletSendBaselineQa() {
  await withWalletSendPage(() => {
    walletSendQaApiRegistry.value?.resetWalletSendQaBaseline();
  });
}

export async function applyWalletSendQaScenario(partial: WalletSendQaScenario) {
  await withWalletSendPage(() => {
    walletSendQaApiRegistry.value?.applyScenario(resolveQaScenario(partial));
  });
}

/** USDT · Ethereum：演示预填（地址 + 金额步）。 */
export async function applyWalletSendUsdtEthDemoQa() {
  await applyWalletSendQaScenario({
    pair: WALLET_SEND_QA_PAIRS.usdtEthereum,
    recipientAddress: WALLET_SEND_DEMO_RECIPIENT.address,
    recipientAddressConfirmed: true,
    amount: WALLET_SEND_DEMO_AMOUNT,
  });
}

/** 粘贴后待点「确定」。 */
export async function applyWalletSendUsdtEthPastePendingQa() {
  await applyWalletSendQaScenario({
    pair: WALLET_SEND_QA_PAIRS.usdtEthereum,
    recipientAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    recipientAddressConfirmed: false,
    recipientComposerOpen: true,
  });
}

/** XLM · Stellar 原生发送方未激活（与 USDT·Stellar 等同套非 EVM 校验）。 */
export async function applyWalletSendXlmStellarSenderInactiveQa() {
  await applyWalletSendQaScenario({
    pair: XLM_STELLAR_PAIR,
    senderRowIndex: 0,
    recipientAddress:
      listWalletSendRecipientAddressBookRows(
        USDT_STELLAR_CURRENCY_ID,
        USDT_STELLAR_NETWORK_ID,
      )[1]?.address
      ?? 'GCKFBEIYTKP6R7CMOHCYEJNMJZP5OZSW3DPSSWM3RMNS3Y5ZOR4TLZLK',
    recipientAddressConfirmed: true,
    amount: '10',
  });
}

/** USDT · Stellar：地址簿选行未激活 Tag。 */
export async function applyWalletSendUsdtStellarRecipientInactiveTagQa() {
  const bookRow = listWalletSendRecipientAddressBookRows(
    USDT_STELLAR_CURRENCY_ID,
    USDT_STELLAR_NETWORK_ID,
  ).find((row) => row.showInactiveTag);
  await applyWalletSendQaScenario({
    pair: WALLET_SEND_QA_PAIRS.usdtStellar,
    recipientAddress: bookRow?.address ?? '',
    recipientAlias: bookRow?.alias,
    recipientAliasFromPicker: true,
    recipientShowEndpointStatusTags: true,
    recipientAddressConfirmed: true,
  });
}

/** USDT · Stellar：发送方信任线缺失提示。 */
export async function applyWalletSendUsdtStellarSenderTrustlineQa() {
  await applyWalletSendQaScenario({
    pair: WALLET_SEND_QA_PAIRS.usdtStellar,
    senderRowIndex: 1,
    recipientAddress:
      listWalletSendRecipientAddressBookRows(
        USDT_STELLAR_CURRENCY_ID,
        USDT_STELLAR_NETWORK_ID,
      )[0]?.address ?? '',
    recipientAddressConfirmed: true,
    amount: '100',
  });
}

/** USDT · Stellar：地址簿信任线缺失 Tag。 */
export async function applyWalletSendUsdtStellarRecipientTrustlineTagQa() {
  const bookRow = listWalletSendRecipientAddressBookRows(
    USDT_STELLAR_CURRENCY_ID,
    USDT_STELLAR_NETWORK_ID,
  ).find((row) => row.showTrustlineMissingTag);
  await applyWalletSendQaScenario({
    pair: WALLET_SEND_QA_PAIRS.usdtStellar,
    recipientAddress: bookRow?.address ?? '',
    recipientAlias: bookRow?.alias,
    recipientAliasFromPicker: Boolean(bookRow?.alias),
    recipientShowEndpointStatusTags: true,
    recipientAddressConfirmed: true,
    amount: '50',
  });
}

/** USDT · Stellar：地址簿浮层。 */
export async function applyWalletSendUsdtStellarAddressBookQa() {
  await applyWalletSendQaScenario({
    pair: WALLET_SEND_QA_PAIRS.usdtStellar,
    openRecipientPicker: true,
  });
}

/** BTC · Bitcoin：通用 EVM 外单链（SegWit 发送方）。 */
export async function applyWalletSendBtcAddressStepQa() {
  await applyWalletSendQaScenario({
    pair: WALLET_SEND_QA_PAIRS.btcBitcoin,
    senderRowIndex: 1,
    recipientAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    recipientAddressConfirmed: true,
  });
}