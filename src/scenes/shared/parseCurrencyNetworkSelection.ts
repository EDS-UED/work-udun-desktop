const SELECTION_KEYS = ['currencyKey', 'symbol', 'cryptoName', 'networkKey', 'networkLabel'] as const;

/** 币种 + 网络选择（钱包地址 / WaaS 子地址）的存储值校验。 */
export function parseCurrencyNetworkSelection<T extends Record<(typeof SELECTION_KEYS)[number], unknown>>(
  raw: unknown,
): T | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const record = raw as Record<string, unknown>;
  if (!SELECTION_KEYS.every((key) => typeof record[key] === 'string')) return undefined;
  return Object.fromEntries(SELECTION_KEYS.map((key) => [key, record[key]])) as T;
}
