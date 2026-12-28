#!/usr/bin/env node
/**
 * 接收页网络步须用 EgNetworkTooltip（Showcase network-picker），禁 AML 手写 EgFlotation 网络表。
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const receivePage = join(ROOT, 'src/scenes/wallet/WalletReceivePage.vue');
const text = readFileSync(receivePage, 'utf8');

const errors = [];

if (!/EgNetworkTooltip/.test(text)) {
  errors.push('WalletReceivePage.vue 须使用 EgNetworkTooltip');
}
if (/RiskControlAmlManualQueryNetworkField|AML_QUERY_NETWORK_OPTIONS/.test(text)) {
  errors.push('WalletReceivePage.vue 禁止 AML 手写网络浮层（RiskControlAmlManualQueryNetworkField / AML_QUERY_NETWORK_OPTIONS）');
}
if (/:network-options\s*=/.test(text)) {
  errors.push('WalletReceivePage.vue EgNetworkTooltip 勿传 network-options（默认 FILTER_NETWORK_TOOLTIP_OPTIONS 与 Showcase 一致）');
}

if (errors.length) {
  console.error('verify-wallet-receive-network-picker: 失败');
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

console.log('verify-wallet-receive-network-picker: ok');