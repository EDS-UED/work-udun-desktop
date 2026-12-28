import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const packPath = join(
  root,
  'src/dev/shell-debug/scenarios/qa/walletReceive/pack.ts',
);

const source = readFileSync(packPath, 'utf8');

if (/label: '接收 ·/.test(source)) {
  console.error(
    'verify-shell-debug-wallet-receive-qa: wallet-receive labels must omit redundant 接收 · prefix (page is already receive)',
  );
  process.exit(1);
}

const idMatches = [...source.matchAll(/id: '(wallet-receive-[^']+)'/g)].map((m) => m[1]);
const uniqueIds = new Set(idMatches);

if (idMatches.length !== uniqueIds.size) {
  console.error('verify-shell-debug-wallet-receive-qa: duplicate scenario ids in pack.ts');
  process.exit(1);
}

const EXPECTED_SCENARIO_COUNT = 5;
if (uniqueIds.size !== EXPECTED_SCENARIO_COUNT) {
  console.error(
    `verify-shell-debug-wallet-receive-qa: expected ${EXPECTED_SCENARIO_COUNT} wallet-receive scenarios, got ${uniqueIds.size}`,
  );
  process.exit(1);
}

if (!source.includes('registerWalletReceiveQaPack();')) {
  console.error(
    'verify-shell-debug-wallet-receive-qa: pack.ts must self-register on load (HMR)',
  );
  process.exit(1);
}

console.log('verify-shell-debug-wallet-receive-qa: ok');