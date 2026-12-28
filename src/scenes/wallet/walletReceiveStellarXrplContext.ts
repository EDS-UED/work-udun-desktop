import type { StellarXrplAddressContext } from '@/scenes/shared/stellarXrpl/stellarXrplTypes';
import {
  buildDefaultStellarXrplAddressContext,
  isStellarXrplCurrencySymbol,
} from '@/scenes/shared/stellarXrpl/stellarXrplCurrencyContext';
import { resolveWalletReceiveCurrencyPreset } from './walletReceiveMockData';

/** 接收说明「了解更多」外链占位（产品提供 URL 后替换）。 */
export const WALLET_RECEIVE_LEARN_MORE_EXTERNAL_HREF = '';

/** 接收页演示：Stellar / XRPL 入账地址与地址列表首行一致，默认未激活。 */
export function resolveWalletReceiveStellarXrplContext(
  currencyId: string | null,
  networkLabel: string | null | undefined,
): StellarXrplAddressContext | undefined {
  const preset = resolveWalletReceiveCurrencyPreset(currencyId);
  if (!preset || !networkLabel?.trim()) return undefined;
  const symbol = preset.label;
  if (!isStellarXrplCurrencySymbol(symbol, networkLabel)) return undefined;
  return buildDefaultStellarXrplAddressContext(symbol, networkLabel, {
    activation: 'inactive',
  });
}

export type WalletReceiveAddressSubmission = {
  type: 'notes' | 'danger' | 'success';
  text: string;
  showLink: boolean;
  /** Notes / Danger 态由 EgFormSubmission 内嵌链接展示，勿写进 text。 */
  linkLabelKey?: 'Learn more';
  /** `showLink` 时跳转外链（占位为空字符串）。 */
  linkHref?: string;
};

function stripInlineLearnMoreCopy(text: string): string {
  return text.replace(/[。．]?\s*了解更多\s*$/u, '').trimEnd();
}

function applyReceiveHintTokenPlaceholder(text: string, symbol: string | undefined): string {
  const token = symbol?.trim();
  if (!token) return text;
  return text.replace(/代币名称/g, token);
}

export function resolveWalletReceiveAddressSubmission(
  ctx: StellarXrplAddressContext | undefined,
  defaultNotesText: string,
  translate: (key: string) => string,
): WalletReceiveAddressSubmission {
  if (!ctx) {
    return { type: 'notes', text: defaultNotesText, showLink: false };
  }

  if (ctx.activation === 'inactive') {
    if (ctx.kind === 'native') {
      return {
        type: 'notes',
        text: translate('Stellar Xrpl Receive Native Inactive Hint'),
        showLink: false,
      };
    }
    return {
      type: 'notes',
      text: stripInlineLearnMoreCopy(translate('Stellar Xrpl Receive Token Inactive Hint')),
      showLink: true,
      linkLabelKey: 'Learn more',
      linkHref: WALLET_RECEIVE_LEARN_MORE_EXTERNAL_HREF,
    };
  }

  if (ctx.kind === 'token' && ctx.trustline === 'missing') {
    return {
      type: 'notes',
      text: stripInlineLearnMoreCopy(
        applyReceiveHintTokenPlaceholder(
          translate('Stellar Xrpl Receive Token Trustline Hint'),
          ctx.symbol,
        ),
      ),
      showLink: true,
      linkLabelKey: 'Learn more',
      linkHref: WALLET_RECEIVE_LEARN_MORE_EXTERNAL_HREF,
    };
  }

  const activeKey =
    ctx.kind === 'native'
      ? 'Stellar Xrpl Receive Native Active Hint'
      : 'Stellar Xrpl Receive Token Active Hint';
  return {
    type: 'notes',
    text: applyReceiveHintTokenPlaceholder(translate(activeKey), ctx.symbol),
    showLink: false,
  };
}