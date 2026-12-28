# Git 分支与协作（work-udun-desktop · eds-desktop）

真源细则在 [`.cursor/rules/work.mdc`](../.cursor/rules/work.mdc) §2.4 / §2.4.1。本文供人工 onboarding；**无 EAS**，对外预览为 **GitHub Pages**（`main` / `yang` push 触发）。

## 1. 双仓库

| 仓库 | 远程 | 角色 |
|------|------|------|
| **work-udun-desktop** | `EDS-UED/work-udun-desktop` | Desktop 业务（**本仓**） |
| eds-desktop | `EDS-UED/eds-desktop`（本地 `../eds-desktop`） | 设计系统 |

- **与其它业务 Desktop 仓无关联**：本仓自有 Git 历史、分支、Pages、`localStorage` 键、dev **4175** / Pages 预览 **4176**。不与任何其它业务仓互相同步代码、共用 `origin`、或改对方本地目录（Agent 亦然）。
- **仅共用 EDS**：通过 `../eds-desktop` + `pnpm` link / Vite alias；EDS 变更后对本仓做 **同步**（build + install + 重启 dev），**≠** 拉取其它业务仓。

日常开发在业务仓 **yang**（长 commit 链，对齐 **work-cregis-desktop** 图）；**main** 为存档 / 定版本线，**不在 main 上日常改码**。常态下 **`origin/yang` 领先 `origin/main`**，直到维护者口头 **「合并」** 才在 main 上叠一层版本快照。**推送 yang ≠ 合并 main**；Agent 不得在「推送」时擅自 `push origin main`。

### main 存档线（叠历史 · 勿再覆盖）

**Agent / 合并步骤真源**： [`.cursor/rules/work.mdc`](../.cursor/rules/work.mdc) §2.4「main 存档线」。

- **main 起点**：**单笔** orphan「开始新的工作流」（含 Pages eds pin 等已定稿在 main 上的树）；**禁止**在 main 上再叠日常 fix（应进 **yang** 或等定档叠快照）。
- **历史**：曾误在 main 上多出一笔 `fix(ci): Pages eds pin…`，已压回起点提交；定档叠层仍按 §1 在 main HEAD 上追加版本快照。
- **此后每次 yang → main**：在 **当前 `main` HEAD 上再提交一笔**，树 = 当时 `yang` + eds pin；**禁** orphan **覆盖** `main`。

合并上 **main** 时顺序：**先 eds-desktop `main`，后 work-udun-desktop `main`**。Pages workflow 中 eds 的 `ref` pin 须等于 **远程 eds-desktop `main` HEAD**（`scripts/verify-pages-eds-pin.mjs`）。

## 2. 双分支（yang · main）— **两条线分开**

与 **work-cregis-desktop** 图一致：**`yang` 与 `main` 是分开的两条线**，各自有独立指针；**不是**「推 yang 就顺便更新 main」。

- **yang**：日常开发，commit 在 **yang 这条线**上不断叠长（图上靠上的一串蓝点）。
- **main**：定档存档，指针停在 **main 这条线**上的版本节点（图上 `origin/main` 橙点，如 `3.10.x：…`）；**只有你口头「合并」**时，才在 **main 当前 HEAD 上再叠一笔快照**，把 main 指针往前挪一层。
- **禁止** `git merge yang`（unrelated histories / 语义也不对）、**禁止**推送 yang 时 `push origin main`、**禁止** `reset --hard yang` 覆盖 main。

```
origin/yang    ○—○—○—○—○   （orphan「开始新的工作流」· SHA ≠ main）

origin/main    ○             （单笔 orphan「开始新的工作流」；定档后再 ○ 3.10.x…）

两列无连线：git merge-base origin/main origin/yang 为空
```

对齐 **cregis**：`origin/main` 与 `origin/yang` **无共同祖先**。各自一笔 **「开始新的工作流」**（**不同 commit SHA**）；main 在定档前通常 **只有这一笔**（不要把 ci fix 叠成 main 上第二笔日常提交）。

**禁止**：在 main 任一 commit 之上继续叠 yang（会连成一条线）；与 main **共用同一 orphan 提交 hash** 再往前叠 yang（Graph 仍会从同点岔出）。

yang 整树重建（维护者 · 仅 `yang` · `--force-with-lease`）：用 `git commit-tree` 新建无父的「开始新的工作流」，再按序 `-p` 链上当前 yang 各提交树；`git reset --hard <tip>` → `push --force-with-lease origin yang`。

定档：**仅**维护者说「合并」→ `commit-tree` 叠快照到 **main HEAD**（不是 `git merge yang`）。

仅 **yang**（日常开发）与 **main**（存档 + Pages）；**无 jojo** 同事线。

| 分支 | 谁 | 说明 |
|------|-----|------|
| **yang** | 维护者工作台 | 可直推 `origin/yang`（ruleset bypass）；**不带动 main** |
| **main** | 定档线 | 仅 **「合并」** 时叠快照 + `push origin/main`；**不跟日常 push** |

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
- **main** 起点：单笔 orphan「开始新的工作流」；定档后为叠层 **3.10.x 快照**。**yang** 为另一 orphan 线。Pages 按触发 ref 的当前树构建。
- 拓扑自检：`node scripts/verify-git-branch-topology.mjs`（`merge-base` 须为空）。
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