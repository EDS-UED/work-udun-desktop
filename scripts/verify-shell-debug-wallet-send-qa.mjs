import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const packPath = join(
  root,
  'src/dev/shell-debug/scenarios/qa/walletSend/pack.ts',
);

const source = readFileSync(packPath, 'utf8');

if (/label: '发送 ·/.test(source)) {
  console.error(
    'verify-shell-debug-wallet-send-qa: wallet-send labels must omit redundant 发送 · prefix (page is already send)',
  );
  process.exit(1);
}

const forbiddenLabelPatterns = [
  /发送 · XRP/,
  /XRP Ledger/,
  /usdtXrpLedger/,
  /xrpLedger/,
  /applyWalletSendXrp/,
  /applyWalletSendUsdtXrp/,
];

for (const pattern of forbiddenLabelPatterns) {
  if (pattern.test(source)) {
    console.error(
      `verify-shell-debug-wallet-send-qa: pack.ts must not match ${pattern}`,
    );
    process.exit(1);
  }
}

const idMatches = [...source.matchAll(/id: '(wallet-send-[^']+)'/g)].map((m) => m[1]);
const uniqueIds = new Set(idMatches);

if (idMatches.length !== uniqueIds.size) {
  console.error('verify-shell-debug-wallet-send-qa: duplicate scenario ids in pack.ts');
  process.exit(1);
}

const deprecated = [
  'wallet-send-xrp-sender-inactive',
  'wallet-send-usdt-xrp-address-book',
];
for (const id of deprecated) {
  if (uniqueIds.has(id)) {
    console.error(`verify-shell-debug-wallet-send-qa: deprecated id still registered: ${id}`);
    process.exit(1);
  }
}

const removedFromPanel = [
  'wallet-send-baseline',
  'wallet-send-usdt-eth-demo',
  'wallet-send-usdt-eth-paste-pending',
];
for (const id of removedFromPanel) {
  if (uniqueIds.has(id)) {
    console.error(`verify-shell-debug-wallet-send-qa: scenario must not be in panel: ${id}`);
    process.exit(1);
  }
}

/** 发送页 QA 已清空（仅 Tag 演示）；registry 仍须自注册以防 HMR 残留。 */
const EXPECTED_SCENARIO_COUNT = 0;
if (uniqueIds.size !== EXPECTED_SCENARIO_COUNT) {
  console.error(
    `verify-shell-debug-wallet-send-qa: expected ${EXPECTED_SCENARIO_COUNT} wallet-send scenarios, got ${uniqueIds.size}`,
  );
  process.exit(1);
}

if (!source.includes('registerWalletSendQaPack();')) {
  console.error(
    'verify-shell-debug-wallet-send-qa: pack.ts must self-register on load (HMR)',
  );
  process.exit(1);
}

console.log('verify-shell-debug-wallet-send-qa: ok');