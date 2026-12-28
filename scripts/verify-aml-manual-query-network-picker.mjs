#!/usr/bin/env node
/**
 * AML 手动查询 · 地址查询网络步须 EgNetworkTooltip，禁 AML_QUERY 手写 EgFlotation 菜单。
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const networkField = join(
  ROOT,
  'src/scenes/risk-control/aml-manual-query/RiskControlAmlManualQueryNetworkField.vue',
);
const text = readFileSync(networkField, 'utf8');

const errors = [];

if (!/EgNetworkTooltip/.test(text)) {
  errors.push('RiskControlAmlManualQueryNetworkField.vue 须使用 EgNetworkTooltip');
}
if (/AML_QUERY_NETWORK_OPTIONS|AML_QUERY_NETWORK_MENU_MAX_HEIGHT/.test(text)) {
  errors.push(
    'RiskControlAmlManualQueryNetworkField.vue 禁止 AML_QUERY_NETWORK_OPTIONS 手写浮层',
  );
}
if (/EgFlotationMenuItem/.test(text)) {
  errors.push('RiskControlAmlManualQueryNetworkField.vue 禁止 EgFlotationMenuItem 网络列表');
}

if (errors.length) {
  console.error('verify-aml-manual-query-network-picker: 失败');
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

console.log('verify-aml-manual-query-network-picker: ok');