# Git 分支与协作（work-udun-desktop · eds-desktop）

真源细则在 [`.cursor/rules/work.mdc`](../.cursor/rules/work.mdc) §2.4 / §2.4.1。本文供人工 onboarding；**无 EAS**，对外预览为 **GitHub Pages**（`main` / `yang` push 触发）。

## 1. 双仓库

| 仓库 | 远程 | 角色 |
|------|------|------|
| **work-udun-desktop** | `EDS-UED/work-udun-desktop` | Desktop 业务（**本仓**） |
| eds-desktop | `EDS-UED/eds-desktop`（本地 `../eds-desktop`） | 设计系统 |

- **与其它业务 Desktop 仓无关联**：本仓自有 Git 历史、分支、Pages、`localStorage` 键、dev **4175** / Pages 预览 **4176**。不与任何其它业务仓互相同步代码、共用 `origin`、或改对方本地目录（Agent 亦然）。
- **仅共用 EDS**：通过 `../eds-desktop` + `pnpm` link / Vite alias；EDS 变更后对本仓做 **同步**（build + install + 重启 dev），**≠** 拉取其它业务仓。

日常开发在业务仓 **yang**；**main** 为存档 / 定版本 / Pages 集成线，**不在 main 上日常改码**。常态下 **yang 比 main 新**。

### main 存档线（叠历史 · 勿再覆盖）

**Agent / 合并步骤真源**： [`.cursor/rules/work.mdc`](../.cursor/rules/work.mdc) §2.4「main 存档线」。

- **起点**：`040fda7`「3.10.0：Stellar…」为 **orphan 单提交**，表示从该点起采用「整树快照」存档（与 `yang` 日常 commit 线无关）。
- **此后每次 yang → main**：在 **当前 `main` HEAD 上再提交一笔**，树 = 当时 `yang` + eds pin；**禁** orphan **覆盖** `main`。

合并上 **main** 时顺序：**先 eds-desktop `main`，后 work-udun-desktop `main`**。Pages workflow 中 eds 的 `ref` pin 须等于 **远程 eds-desktop `main` HEAD**（`scripts/verify-pages-eds-pin.mjs`）。

## 2. 双分支（yang · main）

仅 **yang**（日常开发）与 **main**（存档 + Pages）；**无 jojo** 同事线。

```
yang（维护者工作台 · 日常 commit）
        │
 维护者「合并」 ▼
main（存档 + Pages 定版）
```

| 分支 | 谁 | 说明 |
|------|-----|------|
| **yang** | 维护者工作台 | 可直推 `origin/yang`（ruleset bypass） |
| **main** | 集成线 | 仅维护者 **yang → main**（叠快照，§1） |

### 本地初次对齐

```bash
git fetch origin
git checkout yang && git pull origin yang
```

## 3. GitHub Rulesets

在 **work-udun-desktop** 与 **eds-desktop** 各配置 **两条**（**无** `work-jojo`）：

| Ruleset | 分支 | 要点 |
|---------|------|------|
| **main** | `main` | 禁删 / 禁 force / 禁直 push；须 PR；required check：**Deploy to GitHub Pages**；Bypass merge：**theyangsong** |
| **work-yang** | `yang` | 同上保护；**theyangsong** bypass 直推 yang |

- **yang → main**：**0 review**；维护者按 §1 叠快照；等 **Pages CI** 绿。

说明模板见 `scripts/github-rulesets/README.md`。

## 4. Agent 关键词

| 用户说 | 含义 |
|--------|------|
| **提交** | 全量 commit、工作区干净、**不 push** |
| **拉取** | `fetch` + `pull` 对齐分支；**≠ 同步** |
| **同步** | eds build + `pnpm install` + 重启 dev（§2.1）；**≠ git pull** |
| **合并** | **仅维护者**：yang → main，再 **双仓 push `main`** |
| **推 / 推送** | 双仓干净前提下 **push**（常见备份 `yang`） |

默认：未说以上关键词 → **不 commit / push / merge PR**。

## 5. Pages

- Workflow：`.github/workflows/deploy-pages.yml`
- 触发：`push` 到 **`main`** / **`yang`** 或 `workflow_dispatch`（同一 Pages URL，**后完成 deploy 的分支覆盖**）
- **Environment `github-pages`**：Deployment branches 必须同时允许 **`main`** 与 **`yang`**。仅 `main` 时 yang 会出现 build 绿、deploy 红（无 job steps）。
- **Concurrency**：`pages-${{ github.ref_name }}`，避免 main/yang 互相 `cancel-in-progress` 截断 deploy。
- `main` 自 `040fda7` 起为 **叠层存档**（非每次 orphan 覆盖）；`yang`「开始新的工作流」与 `main` 线独立。Pages 按触发 ref 的当前树构建。
- 本地验 UI：`pnpm dev`（4175）；**禁**用 4176 当日常门禁
- 仓库 API 自检（维护者）：
  ```bash
  gh api repos/EDS-UED/work-udun-desktop/environments/github-pages/deployment-branch-policies
  # 应同时含 name=main 与 name=yang
  ```

## 6. 合并 / 推前校验

```bash
pnpm typecheck
node scripts/verify-user-created-data.mjs
# 其他见 work.mdc §9
node scripts/verify-pages-eds-pin.mjs   # 更新 pin 后
```