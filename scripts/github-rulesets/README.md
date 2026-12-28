# GitHub Rulesets（参考）

与 Mobile 同权限模型。在仓库 **Settings → Rules → Rulesets** 配置，或用 `gh api` 创建。

| 名 | 分支 | 要点 |
|----|------|------|
| work-main | main | 禁删/force；PR；Pages CI；Bypass：**theyangsong** |
| work-yang | yang | 同上；Bypass：**theyangsong** 直推 |

**work-udun-desktop** 无 **jojo** 分支，不配置 `work-jojo`。

两仓均需配置：`EDS-UED/work-udun-desktop`、`EDS-UED/eds-desktop`。

## GitHub Pages · Environment 部署分支（与 cregis 一致）

Settings → Environments → **github-pages** → Deployment branches：**custom** 且须同时含 **`main`** 与 **`yang`**。

```bash
gh api repos/EDS-UED/work-udun-desktop/environments/github-pages/deployment-branch-policies
# total_count: 2，name 分别为 main、yang

# 若缺 yang（symptom：push yang 后 build 绿、deploy 红）：
gh api -X POST repos/EDS-UED/work-udun-desktop/environments/github-pages/deployment-branch-policies -f name=yang
```

本地：`node scripts/verify-github-pages-deployment-branches.mjs`（需 `gh` 已登录）。