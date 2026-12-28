import { convertCryptoAmountToUsdAmount } from '@/scenes/wallet/walletCryptoUsdRates';
import { formatUsdFiatFixed2Decimals } from '@/utils/formatGroupedDisplay';

function normalizeUsdFiatApproxDisplay(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^\$/.test(trimmed) || /^[+-]?\d/.test(trimmed)) {
    return formatUsdFiatFixed2Decimals(trimmed);
  }
  return trimmed;
}

/** 列表 / mock · `≈ $` 副行：crypto 数量 × USD 汇率（静态锚点或已拉取市场价）。 */
export function formatOrderFiatUsdApprox(
  cryptoAmountRaw: string,
  symbol: string | null | undefined,
): string {
  const usd = convertCryptoAmountToUsdAmount(
    cryptoAmountRaw.trim().replace(/,/g, ''),
    symbol,
  );
  if (!usd) return '';
  return normalizeUsdFiatApproxDisplay(usd.startsWith('$') ? usd : `$${usd}`);
}

/** 独立 USDT/USD 计价字段（如 `195,373.26 USDT`）原样保留，其余按 crypto×汇率。 */
export function resolveListCryptoUsdFiatApprox(
  cryptoAmount: string | undefined,
  cryptoSymbol: string | undefined,
  storedFiat?: string | undefined,
): string {
  const stored = String(storedFiat ?? '').trim();
  if (stored && /\b(USDT|USD)\b/i.test(stored) && !/^\$/.test(stored)) {
    return stored;
  }
  const computed = formatOrderFiatUsdApprox(
    String(cryptoAmount ?? '').trim(),
    cryptoSymbol,
  );
  if (computed) return computed;
  const legacy = stored.replace(/^≈\s*/, '');
  return legacy.startsWith('$') ? normalizeUsdFiatApproxDisplay(legacy) : legacy;
}