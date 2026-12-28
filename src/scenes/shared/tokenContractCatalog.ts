import { mapRowNetworkLabelToFilterKey } from '@/scenes/shared/mapRowNetworkLabelToFilterKey';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';

/**
 * 主网代币合约（演示用公开链上地址；来源 Tether / Circle 公告与链浏览器核对）。
 * networkKey 对齐 EgFilter `FILTER_CURRENCY_NETWORK_OPTIONS.key`。
 */
const USDT_TOKEN_CONTRACT_BY_NETWORK: Record<string, string> = {
  'eth-erc20': '0xdAC17F958D2ee523a2206206994597C13D831ec7',
  'bsc': '0x55d398326f99059fF775485246999027B3197955',
  'polygon': '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
  'arb': '0xFd086bC7CD5C761D9eA2f4f089Ae0Cc9c8b3d5C1',
  'optimism': '0x94b008aA0058c8C55c7336393B7831490330ED09',
  'avax-c': '0x9702230A2987542521A2f4f089Ae0Cc9c8b3d5C1',
  base: '0xfde4C96c8593536E31F2EA2031e5BCE3291ebd64',
  sol: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
  'tron-trc20': 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
  stellar: 'GBFXOHZ43EQTONK2PXCSNGT7PKORGOHPIWSI46KYS7YQLTISLO26ZUXY',
  'xrp-ledger': 'rDXnenp8qAu1eWefBLvq1dFYNwQf93Uzam',
  ton: 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs',
  linea: '0xFd086bC7CD5C761D9eA2f4f089Ae0Cc9c8b3d5C1',
  unichain: '0x9151434b16b9763A9D087eC82e34fE62e7a00E5b',
};

const USDC_TOKEN_CONTRACT_BY_NETWORK: Record<string, string> = {
  'eth-erc20': '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  'bsc': '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
  polygon: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
  arb: '0xaf88d065e77c1cC223bc7ffa726caCdfd8fae445',
  optimism: '0x0b2C639c533813f4Aa9D7837CAfE634bD25645DC',
  'avax-c': '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c8b3d5C1',
  base: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  sol: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  'tron-trc20': 'TEkxiTehnzSmSe2XqrBj4w32RUN966rdz8',
  stellar: 'GA5ZSEJYB37JRC5Y4AS6NBHYTZCGEZPYD3LAUQ7N3HL65P2H5KX5FO',
  linea: '0x176211869cA2b568f2a7D4a4eA6e1785A0ebdd9d',
};

const TOKEN_CONTRACT_TABLES: Record<string, Record<string, string>> = {
  USDT: USDT_TOKEN_CONTRACT_BY_NETWORK,
  USDC: USDC_TOKEN_CONTRACT_BY_NETWORK,
};

/** 列表 networkLabel（如 Stellar）→ filter key（xlm）后，须再映射到合约表键。 */
const TOKEN_CONTRACT_NETWORK_ALIASES: Record<string, string> = {
  xlm: 'stellar',
  stellar: 'stellar',
  xrp: 'xrp-ledger',
  'xrp ledger': 'xrp-ledger',
};

/** 发送 / 接收页合约信息：`***` + 地址末 5 位（含字母数字）。 */
export function formatMaskedTokenContractDisplay(fullAddress: string): string {
  const trimmed = fullAddress.trim();
  if (!trimmed) return '';
  return `***${trimmed.slice(-5)}`;
}

function resolveTokenContractTableNetworkKey(candidate: string): string | undefined {
  const trimmed = candidate.trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  const aliased = TOKEN_CONTRACT_NETWORK_ALIASES[lower] ?? lower;
  if (USDT_TOKEN_CONTRACT_BY_NETWORK[aliased] || USDC_TOKEN_CONTRACT_BY_NETWORK[aliased]) {
    return aliased;
  }
  if (USDT_TOKEN_CONTRACT_BY_NETWORK[trimmed] || USDC_TOKEN_CONTRACT_BY_NETWORK[trimmed]) {
    return trimmed;
  }
  return undefined;
}

export function normalizeTokenContractNetworkKey(
  networkKeyOrLabel: string,
): string | undefined {
  const raw = networkKeyOrLabel.trim();
  if (!raw) return undefined;

  const direct = resolveTokenContractTableNetworkKey(raw);
  if (direct) return direct;

  const fromRowLabel = mapRowNetworkLabelToFilterKey(raw);
  if (fromRowLabel) {
    return resolveTokenContractTableNetworkKey(fromRowLabel);
  }

  return undefined;
}

export function resolveTokenContractAddress(
  symbol: string,
  networkKeyOrLabel: string,
): string | undefined {
  const token = symbol.trim().toUpperCase();
  const table = TOKEN_CONTRACT_TABLES[token];
  if (!table) return undefined;
  const networkKey = normalizeTokenContractNetworkKey(networkKeyOrLabel);
  if (!networkKey) return undefined;
  return table[networkKey];
}

export function resolveTokenContractPresentation(
  symbol: string,
  networkKeyOrLabel: string,
): { address: string; masked: string } | undefined {
  const address = resolveTokenContractAddress(symbol, networkKeyOrLabel);
  if (!address) return undefined;
  return { address, masked: formatMaskedTokenContractDisplay(address) };
}

/** 交易记录列表接收方：无钱包地址时用代币合约地址（list-field 地址截断规则）。 */
export function resolvePaymentTransactionListContractAddress(
  row: PaymentEngineRecordRow,
): string | undefined {
  const trustlineSymbols = (row.walletTrustlineTokenSymbols ?? [])
    .map((symbol) => symbol.trim())
    .filter(Boolean);
  const tokenSymbol =
    trustlineSymbols[0]
    || row.orderSymbol?.trim()
    || row.currencySymbol?.trim()
    || '';
  const networkHints = [
    row.currencyNetwork,
    row.networkLabel,
  ]
    .map((hint) => hint?.trim() ?? '')
    .filter(Boolean);
  for (const networkHint of networkHints) {
    const resolved = resolveTokenContractAddress(tokenSymbol, networkHint);
    if (resolved) return resolved;
  }
  return undefined;
}

export function resolveTransactionRecordTrustlineContractAddress(row: {
  trustlineTokenSymbols?: string[];
  symbol?: string;
  networkLabel?: string;
}): string | undefined {
  const tokenSymbol =
    row.trustlineTokenSymbols?.[0]?.trim()
    || row.symbol?.trim()
    || '';
  const networkHint = row.networkLabel?.trim() || '';
  if (!tokenSymbol || !networkHint) return undefined;
  return resolveTokenContractAddress(tokenSymbol, networkHint);
}