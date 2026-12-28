import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const edsRoot = path.resolve(root, '../eds-desktop');
const workflowPath = path.join(root, '.github/workflows/deploy-pages.yml');

function fail(message) {
  console.error(`verify-pages-eds-pin: ${message}`);
  process.exit(1);
}

const workflow = fs.readFileSync(workflowPath, 'utf8');
const refMatch = workflow.match(/repository: EDS-UED\/eds-desktop[\s\S]*?ref:\s*([0-9a-f]{40})/);
if (!refMatch) {
  fail('deploy-pages.yml 未找到 eds-desktop ref pin');
}

const pinSha = refMatch[1];
const detailPath = 'packages/components/src/organisms/detail/Detail.vue';
const show = spawnSync('git', ['show', `${pinSha}:${detailPath}`], {
  cwd: edsRoot,
  encoding: 'utf8',
});

if (show.status !== 0) {
  fail(`无法在 ../eds-desktop 读取 pin ${pinSha} 的 Detail.vue（请 fetch 或更新 pin）`);
}

if (!show.stdout.includes("name=\"headline-main\"")) {
  fail(
    `Pages eds pin ${pinSha} 缺少 EgDetail headline-main slot（AML 查询详情 Headline 会空白）`,
  );
}

const iconPath = 'packages/components/src/atoms/icons/eds-black-list-fill.svg';
const iconShow = spawnSync('git', ['show', `${pinSha}:${iconPath}`], {
  cwd: edsRoot,
  encoding: 'utf8',
});

const queryPanel = fs.readFileSync(
  path.join(root, 'src/scenes/risk-control/RiskControlAmlRecordDetailQueryResultPanel.vue'),
  'utf8',
);

if (queryPanel.includes('eds-black-list-fill') && iconShow.status !== 0) {
  fail(
    `Pages eds pin ${pinSha} 无 eds-black-list-fill；处置建议须用 eds-black-list 或提升 pin`,
  );
}

const presetsPath = 'packages/components/src/organisms/detail/applyItemPresets.ts';
const presetsShow = spawnSync('git', ['show', `${pinSha}:${presetsPath}`], {
  cwd: edsRoot,
  encoding: 'utf8',
});

if (presetsShow.status === 0 && presetsShow.stdout.includes("titleIcon: 'eds-hierarchy'")) {
  const hierarchyIconPath = 'packages/components/src/atoms/icons/eds-hierarchy.svg';
  const hierarchyShow = spawnSync('git', ['show', `${pinSha}:${hierarchyIconPath}`], {
    cwd: edsRoot,
    encoding: 'utf8',
  });
  if (hierarchyShow.status !== 0) {
    fail(
      `Pages eds pin ${pinSha} 的 brand-number 使用 eds-hierarchy，但 pin 中无该 SVG`,
    );
  }
}

const remoteMain = spawnSync('git', ['rev-parse', 'origin/main'], {
  cwd: edsRoot,
  encoding: 'utf8',
});
if (remoteMain.status !== 0) {
  fail('无法读取 ../eds-desktop origin/main（请先 git fetch origin main）');
}
const remoteMainSha = remoteMain.stdout.trim();
if (pinSha !== remoteMainSha) {
  fail(
    `Pages eds pin ${pinSha} 须等于远程 eds-desktop main HEAD ${remoteMainSha}（本地 alias 用工作区 EDS，pin 落后会导致 Pages 菜单/组件与 4175 不一致）`,
  );
}

const menuPresetsPath = 'packages/components/src/organisms/module-menu/moduleMenuPresets.ts';
const menuShow = spawnSync('git', ['show', `${pinSha}:${menuPresetsPath}`], {
  cwd: edsRoot,
  encoding: 'utf8',
});
if (menuShow.status !== 0) {
  fail(`无法在 ../eds-desktop 读取 pin ${pinSha} 的 moduleMenuPresets.ts`);
}
if (
  !menuShow.stdout.includes("label: 'Webhook Config'")
  || !menuShow.stdout.includes("label: 'Webhook Push'")
) {
  fail(
    `Pages eds pin ${pinSha} 的 UDun Developer 菜单缺少 Webhook Config / Webhook Push（与本地 EDS 不一致）`,
  );
}

console.log(
  `verify-pages-eds-pin: ok (${pinSha.slice(0, 7)} = origin/main, headline-main, Udun Webhook menus)`,
);
