#!/usr/bin/env node
/**
 * 接收页网络图标：多链列表 + registry 登记的主网 cryptoName 须在 EDS SVG 存在。
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const EDS_CRYPTO = join(ROOT, '../eds-desktop/packages/components/src/atoms/crypto');

function fail(message) {
  console.error(`verify-wallet-receive-native-networks: ${message}`);
  process.exit(1);
}

function listSvgBases() {
  return new Set(
    readdirSync(EDS_CRYPTO)
      .filter((name) => name.endsWith('.svg'))
      .map((name) => name.replace(/\.svg$/i, '')),
  );
}

function isRegisteredCryptoName(name, svgBases) {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return false;
  if (svgBases.has(trimmed)) return true;
  if (!trimmed.toLowerCase().startsWith('eds-') && svgBases.has(`eds-${trimmed}`)) return true;
  return false;
}

function extractCryptoNamesFromObjectLiteral(source, exportConstName) {
  const marker = `export const ${exportConstName}`;
  const start = source.indexOf(marker);
  if (start < 0) return [];
  const slice = source.slice(start, start + 12000);
  const matches = [...slice.matchAll(/cryptoName:\s*['`]([^'`]+)['`]/g)];
  return matches.map((m) => m[1]);
}

const svgBases = listSvgBases();

const waasSource = readFileSync(
  join(ROOT, 'src/scenes/waas-project/waasSubAddressCurrencyPickerData.ts'),
  'utf8',
);
const waasNames = extractCryptoNamesFromObjectLiteral(waasSource, 'WAAS_SUB_ADDRESS_NETWORK_OPTIONS');

const filterSource = readFileSync(
  join(ROOT, '../eds-desktop/packages/components/src/organisms/filter/filterCurrencyPresets.ts'),
  'utf8',
);
const filterNames = extractCryptoNamesFromObjectLiteral(
  filterSource,
  'FILTER_CURRENCY_NETWORK_OPTIONS',
);

const registrySource = readFileSync(
  join(ROOT, 'src/scenes/wallet/walletReceiveNativeNetworkRegistry.ts'),
  'utf8',
);
const registryNames = [
  ...registrySource.matchAll(/cryptoName:\s*['`]([^'`]+)['`]/g),
]
  .map((m) => m[1])
  .filter((name) => name !== '—' && name !== '(缺失)');

const allNames = [...new Set([...waasNames, ...filterNames, ...registryNames])];
const missing = allNames.filter((name) => !isRegisteredCryptoName(name, svgBases));

if (missing.length > 0) {
  fail(`下列 cryptoName 无对应 SVG:\n${missing.map((n) => `  - ${n}`).join('\n')}`);
}

if (waasNames.length < 13) {
  fail(`WaaS 多链网络应不少于 13 项，当前解析到 ${waasNames.length}`);
}

if (!registrySource.includes('listWalletReceiveNetworkIconGaps')) {
  fail('walletReceiveNativeNetworkRegistry.ts 须导出 listWalletReceiveNetworkIconGaps');
}

if (!existsSync(join(ROOT, 'src/scenes/wallet/walletReceiveMockData.ts'))) {
  fail('缺少 walletReceiveMockData.ts');
}

const mockSource = readFileSync(join(ROOT, 'src/scenes/wallet/walletReceiveMockData.ts'), 'utf8');
if (!mockSource.includes('resolveWalletReceiveNativeNetworkForPreset')) {
  fail('walletReceiveMockData 须接 walletReceiveNativeNetworkRegistry');
}
if (!mockSource.includes('WALLET_RECEIVE_MULTICHAIN_NETWORKS')) {
  fail('多链网络须用 WALLET_RECEIVE_MULTICHAIN_NETWORKS');
}
if (!registrySource.includes('FILTER_CURRENCY_NETWORK_OPTIONS')) {
  fail('多链网络须与 FILTER_CURRENCY_NETWORK_OPTIONS 同源');
}

console.log('✓ verify-wallet-receive-native-networks passed');
console.log(`  checked ${allNames.length} cryptoName entries against ${svgBases.size} EDS SVG assets`);