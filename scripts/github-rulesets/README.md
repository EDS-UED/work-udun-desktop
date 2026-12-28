# GitHub Rulesets（参考）

与 Mobile 同权限模型。在仓库 **Settings → Rules → Rulesets** 配置，或用 `gh api` 创建。

| 名 | 分支 | 要点 |
|----|------|------|
| work-main | main | 禁删/force；PR；Pages CI；Bypass：**theyangsong** |
| work-yang | yang | 同上；Bypass：**theyangsong** 直推 |

**work-udun-desktop** 无 **jojo** 分支，不配置 `work-jojo`。

两仓均需配置：`EDS-UED/work-udun-desktop`、`EDS-UED/eds-desktop`。