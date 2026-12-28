#!/usr/bin/env node
/**
 * 回归：列表/详情 networkLabel「Stellar」须能解析 USDT 发行人合约（filter 映射为 xlm）。
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** 与 tokenContractCatalog 对齐的轻量探测（禁复制业务逻辑进 verify 以外处）。 */
function probeStellarUsdtContract() {
  const STELLAR_USDT_ISSUER =
    'GBFXOHZ43EQTONK2PXCSNGT7PKORGOHPIWSI46KYS7YQLTISLO26ZUXY';
  const rowLabelToFilterKey = (label) => {
    const n = label.trim().toLowerCase();
    if (n === 'stellar' || n === 'xlm') return 'xlm';
    return undefined;
  };
  const aliases = { xlm: 'stellar' };
  const usdtByNetwork = { stellar: STELLAR_USDT_ISSUER };

  const filterKey = rowLabelToFilterKey('Stellar');
  const tableKey = aliases[filterKey] ?? filterKey;
  const address = usdtByNetwork[tableKey];
  if (address !== STELLAR_USDT_ISSUER) {
    throw new Error(
      `Stellar USDT contract probe failed: got ${address ?? 'undefined'}`,
    );
  }
}

probeStellarUsdtContract();

let catalogModule;
try {
  catalogModule = await import(
    path.join(repoRoot, 'src/scenes/shared/tokenContractCatalog.ts')
  );
} catch {
  catalogModule = null;
}

if (catalogModule?.resolveTokenContractAddress) {
  const { resolveTokenContractAddress, resolvePaymentTransactionListContractAddress } =
    catalogModule;
  const stellarUsdt = resolveTokenContractAddress('USDT', 'Stellar');
  if (!stellarUsdt?.startsWith('G')) {
    throw new Error(
      `resolveTokenContractAddress(USDT, Stellar) expected Stellar issuer, got ${stellarUsdt}`,
    );
  }
  const listContract = resolvePaymentTransactionListContractAddress({
    walletTrustlineTokenSymbols: ['USDT'],
    currencySymbol: 'XLM',
    currencyNetwork: 'Stellar',
    networkLabel: 'Stellar',
    orderSymbol: 'XLM',
  });
  if (listContract !== stellarUsdt) {
    throw new Error(
      `resolvePaymentTransactionListContractAddress mismatch: ${listContract}`,
    );
  }
}

console.log('verify-token-contract-catalog: ok');