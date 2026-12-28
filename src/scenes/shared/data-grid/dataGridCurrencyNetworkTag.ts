/** 与 EDS `DataGridCell` · `isMainnetCurrency` 对齐：主网原生币不展示网络 Tag。 */
const MAINNET_NETWORKS: Record<string, readonly string[]> = {
  BTC: ['bitcoin', 'btc'],
  ETH: ['ethereum', 'eth'],
  TRX: ['tron', 'trx'],
  XLM: ['stellar', 'xlm'],
  BNB: ['bnb smart chain', 'bsc', 'bnb'],
  SOL: ['solana', 'sol'],
  LTC: ['litecoin', 'ltc'],
  DOGE: ['dogecoin', 'doge'],
  XRP: ['ripple', 'xrp', 'xrp ledger'],
  ADA: ['cardano', 'ada'],
  DOT: ['polkadot', 'dot'],
  AVAX: ['avalanche', 'avax'],
  TON: ['ton'],
};

function isMainnetNativeCurrency(unit: string, network: string): boolean {
  const natives = MAINNET_NETWORKS[unit.trim().toUpperCase()];
  if (!natives) return false;
  const chain = network.trim().toLowerCase();
  if (!chain) return true;
  return natives.includes(chain);
}

/** 币种列 `network` 字段：有值时 Grid 才渲染网络 Tag。 */
export function resolveDataGridCurrencyNetworkTag(
  unit: string,
  networkLabel: string | undefined,
): string | undefined {
  const network = networkLabel?.trim();
  if (!network) return undefined;
  if (isMainnetNativeCurrency(unit, network)) return undefined;
  return network;
}