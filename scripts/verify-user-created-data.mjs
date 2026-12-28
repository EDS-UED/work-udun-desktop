#!/usr/bin/env node
/**
 * 数据生命周期（种子永久 · 用户数据 / 偏好 6h）不变量 · work.mdc §7.3。
 * 1. 每个 *UserCreatedPersistence.ts 经 defineUserCreatedDataModule 登记；id / bucket 唯一且一一对应。
 * 2. appUserCreatedDataBuckets.ts 每个 bucket 都被某模块独占。
 * 3. definePersistedState 的 `${tier}.${id}` 全局唯一。
 * 4. 业务禁直接 localStorage（仅 envelope 文件）。
 * 5. 每个 showAppEndFeedback* 调用文件须在 scripts/user-created-data-flows.json 归类；persisted 引用的模块须存在。
 * 6. 种子数据禁写 envelope（persistence 文件禁 import egDataListMockData）。
 * 7. 模块级可变状态（ref / reactive / Map / Set，非 src/dev）须分层：definePersistedState，
 *    或紧邻注释 `@state user-data <模块id>` / `@state preference <模块id>` / `@state runtime — 原因`。
 * 8. .vue 内 EgSwitch v-model 绑定组件本地 ref（设置开关）须同样标注 @state。
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');
const errors = [];
const warnings = [];

const LOCAL_STORAGE_ALLOWLIST = new Set(['src/utils/appUserCreatedDataPersistence.ts']);

const FEEDBACK_EXEMPT = new Set(['src/composables/appEndFeedback.ts']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) walk(abs, out);
    else if (/\.(ts|vue)$/.test(name)) out.push(abs);
  }
  return out;
}

const files = walk(SRC).map((abs) => ({
  rel: relative(ROOT, abs).split('\\').join('/'),
  text: readFileSync(abs, 'utf8'),
}));

const bucketsSource = readFileSync(join(SRC, 'utils/appUserCreatedDataBuckets.ts'), 'utf8');
const bucketConstants = [...bucketsSource.matchAll(/export const (USER_CREATED_BUCKET_\w+)\s*=\s*'([^']+)'/g)]
  .map(([, name, key]) => ({ name, key }));
const bucketKeys = bucketConstants.map((b) => b.key);
if (new Set(bucketKeys).size !== bucketKeys.length) {
  errors.push('appUserCreatedDataBuckets.ts 存在重复 bucket key');
}

const moduleIds = new Map();
const bucketOwner = new Map();

for (const file of files.filter((f) => f.rel.endsWith('UserCreatedPersistence.ts'))) {
  const defs = [...file.text.matchAll(/defineUserCreatedDataModule\(\{\s*id:\s*'([^']+)',\s*buckets:\s*\[([^\]]*)\]/g)];
  if (!defs.length) {
    errors.push(`${file.rel} 须调用 defineUserCreatedDataModule({ id, buckets, hydrate, sync, clearInMemory })`);
    continue;
  }
  if (/egDataListMockData/.test(file.text)) {
    errors.push(`${file.rel} 禁引用 egDataListMockData（种子数据不入 6h envelope）`);
  }
  for (const [, id, bucketList] of defs) {
    if (moduleIds.has(id)) errors.push(`模块 id 重复：${id}（${moduleIds.get(id)} / ${file.rel}）`);
    moduleIds.set(id, file.rel);
    const names = bucketList.split(',').map((s) => s.trim()).filter(Boolean);
    if (!names.length) errors.push(`${file.rel} 模块 ${id} 未声明 buckets`);
    for (const name of names) {
      const bucket = bucketConstants.find((b) => b.name === name);
      if (!bucket) {
        errors.push(`${file.rel} 模块 ${id} 引用未登记 bucket ${name}`);
        continue;
      }
      if (bucketOwner.has(bucket.key)) {
        errors.push(`bucket ${bucket.key} 被多个模块占用：${bucketOwner.get(bucket.key)} / ${id}`);
      }
      bucketOwner.set(bucket.key, id);
    }
  }
}

for (const bucket of bucketConstants) {
  if (!bucketOwner.has(bucket.key)) {
    errors.push(`bucket ${bucket.key}（${bucket.name}）无模块认领；删除常量或补 *UserCreatedPersistence.ts`);
  }
}

const PERSISTED_STATE_DEFINITION = 'src/utils/definePersistedState.ts';
for (const file of files.filter((f) => f.rel !== PERSISTED_STATE_DEFINITION && !f.rel.startsWith('src/dev/'))) {
  const calls = file.text.match(/\bdefinePersistedState\s*(?:<[^(]*>)?\s*\(/g) ?? [];
  const defs = [
    ...file.text.matchAll(
      /\bdefinePersistedState\s*(?:<[^(]*>)?\s*\(\{\s*id:\s*'([^']+)',\s*tier:\s*'(user-data|preference)'/g,
    ),
  ];
  if (calls.length !== defs.length) {
    errors.push(`${file.rel} definePersistedState 须以字面量 { id: '…', tier: 'user-data' | 'preference' } 开头（便于校验唯一）`);
  }
  for (const [, id, tier] of defs) {
    const moduleId = `${tier}.${id}`;
    if (moduleIds.has(moduleId)) errors.push(`模块 id 重复：${moduleId}（${moduleIds.get(moduleId)} / ${file.rel}）`);
    moduleIds.set(moduleId, file.rel);
  }
}

const STATE_DECL =
  /^(?:export\s+)?(?:const|let)\s+([a-z_$][\w$]*)\s*(?::[^\n]*?)?=\s*(?:(?:ref|shallowRef|reactive|shallowReactive|customRef)\b\s*(?:<[^\n]*>)?\s*\(|new\s+(?:Map|Set|WeakMap|WeakSet)\b)/gm;
const STATE_TAG = /@state\s+(runtime|user-data|preference)\b\s*(.*)/;

function stateTagAbove(lines, lineIndex) {
  const sameLine = STATE_TAG.exec(lines[lineIndex]);
  if (sameLine) return sameLine;
  for (let i = lineIndex - 1; i >= 0; i -= 1) {
    const line = lines[i].trim();
    if (!/^(\/\/|\/\*|\*)/.test(line)) return null;
    const hit = STATE_TAG.exec(line);
    if (hit) return hit;
  }
  return null;
}

function checkStateTag(rel, name, tag) {
  if (!tag) {
    errors.push(
      `${rel} 状态 ${name} 未分层：用 definePersistedState，或注释 @state user-data|preference <模块id> / @state runtime — 原因`,
    );
    return;
  }
  const [, tier, rest] = tag;
  const detail = rest.replace(/\*\/\s*$/, '').trim();
  if (tier === 'runtime') {
    if (!/^[—-]\s*\S/.test(detail)) errors.push(`${rel} 状态 ${name} @state runtime 须写原因（@state runtime — …）`);
    return;
  }
  const moduleId = detail.split(/\s+/)[0];
  if (!moduleId || !moduleIds.has(moduleId)) {
    errors.push(`${rel} 状态 ${name} @state ${tier} 引用的模块 ${moduleId || '(空)'} 不存在`);
  }
}

let classifiedStateCount = 0;
for (const file of files.filter((f) => f.rel.endsWith('.ts') && !f.rel.startsWith('src/dev/'))) {
  const lines = file.text.split('\n');
  for (const match of file.text.matchAll(STATE_DECL)) {
    const lineIndex = file.text.slice(0, match.index).split('\n').length - 1;
    checkStateTag(file.rel, match[1], stateTagAbove(lines, lineIndex));
    classifiedStateCount += 1;
  }
}

for (const file of files.filter((f) => f.rel.endsWith('.vue') && !f.rel.startsWith('src/dev/'))) {
  const lines = file.text.split('\n');
  for (const [, name] of file.text.matchAll(/<EgSwitch\b[^>]*\bv-model="([A-Za-z_$][\w$]*)"/g)) {
    const decl = new RegExp(`^\\s*const\\s+${name}\\s*=\\s*ref\\b`, 'm').exec(file.text);
    if (!decl) continue;
    const lineIndex = file.text.slice(0, decl.index).split('\n').length - 1;
    checkStateTag(file.rel, `${name}（EgSwitch 组件本地状态）`, stateTagAbove(lines, lineIndex));
    classifiedStateCount += 1;
  }
}

for (const file of files) {
  if (/\blocalStorage\b/.test(file.text) && !LOCAL_STORAGE_ALLOWLIST.has(file.rel)) {
    const code = file.text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    if (/\blocalStorage\b/.test(code)) {
      errors.push(`${file.rel} 禁直接使用 localStorage；用户数据 / 偏好走 definePersistedState 或 defineUserCreatedDataModule`);
    }
  }
  if (/\bregisterUserCreatedData(Sync|ExpireClear)\b/.test(file.text)) {
    errors.push(`${file.rel} 使用已废弃的 register* API；改用 defineUserCreatedDataModule`);
  }
}

const fileByRel = new Map(files.map((f) => [f.rel, f]));
const PERSISTENCE_MARK = /tier:\s*'user-data'|@state\s+user-data\b|\bflushUserCreatedDataSync\s*\(/;

function resolveImport(fromRel, spec) {
  let base;
  if (spec.startsWith('@/')) base = `src/${spec.slice(2)}`;
  else if (spec.startsWith('.')) base = join(fromRel, '..', spec).split('\\').join('/');
  else return null;
  for (const candidate of [base, `${base}.ts`, `${base}.vue`, `${base}/index.ts`]) {
    if (fileByRel.has(candidate)) return candidate;
  }
  return null;
}

/**
 * 本文件或其直接 import 是否已有 user-data 状态 / 写回；返回命中文件。
 * `ignoreReach` 登记与该成功流程无关的既有依赖（须真无关，否则应改 persisted）。
 */
function findPersistenceReach(rel, ignoreReach = []) {
  const file = fileByRel.get(rel);
  if (!file) return null;
  if (PERSISTENCE_MARK.test(file.text) && !ignoreReach.includes(rel)) return rel;
  for (const [, spec] of file.text.matchAll(/^\s*import\s+(?!type\b)[^'"]*['"]([^'"]+)['"]/gm)) {
    const target = resolveImport(rel, spec);
    if (
      target
      && target !== 'src/utils/appUserCreatedDataSync.ts'
      && !ignoreReach.includes(target)
      && PERSISTENCE_MARK.test(fileByRel.get(target).text)
    ) {
      return target;
    }
  }
  return null;
}

const flows = JSON.parse(readFileSync(join(ROOT, 'scripts/user-created-data-flows.json'), 'utf8'))
  .successFeedbackCallSites;

const feedbackFiles = files
  .filter((f) => !FEEDBACK_EXEMPT.has(f.rel))
  .filter((f) => /\bshowAppEndFeedback(AfterOverlay)?\s*\(/.test(f.text))
  .map((f) => f.rel);

for (const rel of feedbackFiles) {
  const entry = flows[rel];
  if (!entry) {
    errors.push(
      `${rel} 调用成功反馈但未在 scripts/user-created-data-flows.json 归类（persisted / no-user-data / pending-store）`,
    );
    continue;
  }
  if (entry.kind === 'persisted') {
    if (!entry.modules?.length) errors.push(`${rel} kind=persisted 须列 modules`);
    for (const id of entry.modules ?? []) {
      if (!moduleIds.has(id)) errors.push(`${rel} 引用不存在的用户数据模块 ${id}`);
    }
  } else if (entry.kind === 'no-user-data' || entry.kind === 'pending-store') {
    if (!entry.reason) errors.push(`${rel} kind=${entry.kind} 须写 reason`);
    if (entry.kind === 'pending-store') {
      warnings.push(`${rel}：${entry.reason}`);
      const persistedVia = findPersistenceReach(rel, entry.ignoreReach);
      if (persistedVia) {
        errors.push(
          `${rel} 已接入持久化（${persistedVia}），须在 user-data-flows.json 改为 kind=persisted 并列 modules`,
        );
      }
    }
  } else {
    errors.push(`${rel} kind 非法：${entry.kind}`);
  }
}

for (const rel of Object.keys(flows)) {
  if (!feedbackFiles.includes(rel)) {
    errors.push(`user-created-data-flows.json 登记了 ${rel}，但该文件已无成功反馈调用；请移除`);
  }
}

if (warnings.length) {
  console.warn(`verify-user-created-data: ${warnings.length} 个流程尚无会话真源（pending-store）`);
  for (const line of warnings) console.warn(`  - ${line}`);
}

if (errors.length) {
  for (const line of errors) console.error(`verify-user-created-data: ${line}`);
  process.exit(1);
}

console.log(
  `verify-user-created-data: ok（${moduleIds.size} 模块 / ${classifiedStateCount} 状态已分层 / ${feedbackFiles.length} 成功流程已归类）`,
);