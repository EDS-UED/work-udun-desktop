#!/usr/bin/env node
/**
 * 钱包 ↔ WaaS 币种选择数据层不得互引，避免运行时循环依赖导致白屏。
 * 真源：defaultMultichainNetworkKey.ts · walletDefaultAddressScopeKey.ts
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();

const FORBIDDEN_CROSS = [
  [
    'src/scenes/wallet/walletAddressCurrencyPickerData.ts',
    'waasSubAddressCurrencyPickerData',
  ],
  [
    'src/scenes/waas-project/waasSubAddressCurrencyPickerData.ts',
    'walletAddressCurrencyPickerData',
  ],
  [
    'src/scenes/shared/defaultMultichainNetworkKey.ts',
    'walletAddressCurrencyPickerData',
  ],
  [
    'src/scenes/shared/defaultMultichainNetworkKey.ts',
    'waasSubAddressCurrencyPickerData',
  ],
];

const PAYMENT_ENGINE_LIST = 'src/scenes/payment-engine/PaymentEngineDataListPage.vue';

const errors = [];

function read(rel) {
  return readFileSync(join(ROOT, rel), 'utf8');
}

for (const [file, forbiddenImportFragment] of FORBIDDEN_CROSS) {
  const text = read(file);
  if (text.includes(forbiddenImportFragment)) {
    errors.push(
      `${file} 禁引用含「${forbiddenImportFragment}」的模块`,
    );
  }
}

const paymentEngineText = read(PAYMENT_ENGINE_LIST);
if (/useWalletAddressDefaultTags/.test(paymentEngineText)) {
  errors.push(
    `${PAYMENT_ENGINE_LIST} 须通过 useAddressListDefaultScopeSeed 接默认地址种子`,
  );
}

if (errors.length) {
  console.error('verify-wallet-waas-picker-imports: 失败');
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

console.log('verify-wallet-waas-picker-imports: ok');