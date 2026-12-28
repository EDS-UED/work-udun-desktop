#!/usr/bin/env node
/**
 * GitHub Pages Environment 须同时允许 main + yang 部署（对齐 work-cregis-desktop）。
 * 缺 yang 时：build 绿、deploy 红 — Branch "yang" is not allowed to deploy…
 *
 * 维护者修复（与 cregis 一致）：
 *   gh api -X POST repos/EDS-UED/work-udun-desktop/environments/github-pages/deployment-branch-policies -f name=yang
 */
import { execSync } from 'node:child_process';

const REPO = process.env.GITHUB_PAGES_VERIFY_REPO ?? 'EDS-UED/work-udun-desktop';
const REQUIRED = ['main', 'yang'];

function listBranchPolicies() {
  const raw = execSync(
    `gh api repos/${REPO}/environments/github-pages/deployment-branch-policies`,
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const json = JSON.parse(raw);
  return (json.branch_policies ?? []).map((entry) => entry.name);
}

function main() {
  let names;
  try {
    names = listBranchPolicies();
  } catch (error) {
    console.warn(
      `verify-github-pages-deployment-branches: skip（无法 gh api：${error.message?.trim() ?? error}）`,
    );
    process.exit(0);
  }

  const missing = REQUIRED.filter((branch) => !names.includes(branch));
  if (missing.length > 0) {
    console.error(
      `verify-github-pages-deployment-branches: github-pages 缺部署分支：${missing.join(', ')}`,
    );
    console.error(`当前允许：${names.join(', ') || '(无)'}`);
    console.error(
      `修复示例：gh api -X POST repos/${REPO}/environments/github-pages/deployment-branch-policies -f name=yang`,
    );
    process.exit(1);
  }

  console.log(`verify-github-pages-deployment-branches: ok（${REPO} → ${names.join(', ')}）`);
}

main();