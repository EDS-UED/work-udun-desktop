#!/usr/bin/env node
/**
 * 整页 EgDataList 外壳真源：src/scenes/shared/egDataListPageShell.module.css
 * 禁止 listScroll* 自搓滚动壳；业务 module.css 勿复制 dataListNest 块（应 composes 真源）。
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');
const SHELL = 'src/scenes/shared/egDataListPageShell.module.css';
const errors = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) {
      if (name === 'dev') continue;
      walk(abs, out);
    } else if (/\.(vue|css)$/.test(name)) {
      out.push(abs);
    }
  }
  return out;
}

const files = walk(SRC).map((abs) => ({
  rel: relative(ROOT, abs).split('\\').join('/'),
  text: readFileSync(abs, 'utf8'),
}));

for (const file of files) {
  if (file.rel === SHELL) continue;
  if (/listScroll(?:Body|Content)/.test(file.text)) {
    errors.push(`${file.rel} 禁止 listScrollBody/listScrollContent（用 egDataListPageShell）`);
  }
}

const duplicateNestPattern = /\.dataListNest\s*\{[^}]*display:\s*flex/s;
const duplicateListRegionPattern = /\.listRegion\s*\{[^}]*display:\s*flex/s;
const POPUP_LIST_REGION_ALLOW = 'src/scenes/tasks/shared/TaskAddressDetailsPopup.module.css';

for (const file of files) {
  if (file.rel === SHELL) continue;
  if (/listRegionFill/.test(file.text)) {
    errors.push(
      `${file.rel} 禁止 listRegionFill（整页列表用 listRegion + EgLayout overlay；fill 仅用 batchDetailDataList*）`,
    );
  }
}

for (const file of files.filter((f) => f.rel.endsWith('.module.css'))) {
  if (file.rel === SHELL) continue;
  if (duplicateNestPattern.test(file.text) && !/composes:\s*dataListNest/.test(file.text)) {
    errors.push(
      `${file.rel} 勿手写 .dataListNest，改为 composes: dataListNest from egDataListPageShell`,
    );
  }
  if (
    file.rel !== POPUP_LIST_REGION_ALLOW &&
    duplicateListRegionPattern.test(file.text) &&
    !/composes:\s*listRegion/.test(file.text)
  ) {
    errors.push(
      `${file.rel} 勿手写 .listRegion flex 壳，改为 composes: listRegion from egDataListPageShell`,
    );
  }
}

if (errors.length) {
  console.error('verify-eg-data-list-page-shell: 失败');
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

console.log('verify-eg-data-list-page-shell: ok');