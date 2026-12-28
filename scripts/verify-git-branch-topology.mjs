#!/usr/bin/env node
/**
 * main / yang 须为两条无关历史（merge-base 为空），对齐 work-cregis-desktop。
 * 真源：work.mdc §2.4「双分支图形态」、docs/git-branch-workflow.md §2
 */
import { execSync } from 'node:child_process';

function sh(command) {
  return execSync(command, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function mergeBaseEmpty() {
  try {
    sh('git merge-base origin/main origin/yang');
    return false;
  } catch {
    return true;
  }
}

function main() {
  try {
    sh('git fetch origin main yang');
  } catch {
    // 无网络时沿用本地 origin/*
  }

  if (!mergeBaseEmpty()) {
    const sha = sh('git merge-base origin/main origin/yang');
    console.error(
      'verify-git-branch-topology: origin/main 与 origin/yang 有共同祖先（Graph 不应相接）',
    );
    console.error(`merge-base: ${sha}`);
    console.error('见 work.mdc §2.4 双分支图形态、docs/git-branch-workflow.md §2');
    process.exit(1);
  }

  const mainCount = Number(sh('git rev-list --count origin/main'));
  if (mainCount < 1) {
    console.error('verify-git-branch-topology: origin/main 无提交');
    process.exit(1);
  }

  const yangRootMsg = sh(
    'git log -1 --format=%s $(git rev-list --max-parents=0 origin/yang)',
  );

  console.log(
    `verify-git-branch-topology: ok（无 merge-base · main commits=${mainCount} · yang 根="${yangRootMsg}"）`,
  );
}

main();