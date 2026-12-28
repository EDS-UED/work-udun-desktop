# Stellar / XRPL · PC 验收清单

对照 PRD《PC 端 - 新增 XRP Ledger 和 Stellar 网络及代币支持》。演示环境以 mock 为主；链上真源接入后替换数据层即可。

## 钱包

- [x] **币种管理**：可搜索添加 XLM（名称 Stellar Lumens，网络 Stellar）及 XRPL 代币（演示 catalog 含 Stellar 网络项 · `FILTER_CURRENCY_PRESETS`）。
- [x] **地址列表 Tag**：「未激活」与「未建立资产信任」均为灰色系统 Tag（`system-type="gray"`）；顺序在地址后：默认收款 → 默认付款 → 未激活 → 未建立资产信任 → 隔离见证 → 复制。
- [x] **更多 · 接收 / 温馨提示**：`EgDialog` standard 弹窗（非 Detail 大壳），仅标题 + 说明 + 确定。
- [x] **建立资产信任**：`EgSkid` 侧滑（代币多选 + Stellar / XRPL 矿工费预览 + 确认/取消）。
- [x] **更多菜单**：Stellar/XRPL 币种出现「建立资产信任」；「接收」仅未激活/缺信任线打开温馨提示（正常收款无该弹层）。
- [x] **未激活拦截**：未激活地址点「建立资产信任」→ 温馨提示（至少 1 XLM/XRP · `useStellarXrplOverlayFlow.openTrustline`）。
- [x] **建立资产信任**：已激活地址 → 多选 USDT/USDC → 确认 → 成功反馈（`Success`）。
- [x] **Stellar / XRPL 矿工费**：建立信任 Skid 内展示单价 + 预览（Operation 数 × 单价）。
- [x] **发送校验**：`WalletSendPage` · `validateStellarXrplSendToRecipient`；接收方 Tag + 标准 Dialog 提示。

## 协作 · 签名

- [x] 协作六类列表（待审批 / 待签名 / 已审批 / 已签名 / 全部 / 我发起的）：第 1 / 5 / 9 / 10 条 · USDT（XRPL）/ USDT（Stellar）/ XLM / XRP；第 5 条接收方「未激活」Tag。
- [x] 点击「签名」：`validateStellarXrplSigningPass` / `validateStellarSigningSend`（Stellar · XLM 与代币余额 / 矿工费 / 接收方激活与信任线；文案含「了解更多」）。
- [x] 批量签名不可签原因：`address-not-activated` · `trustline-not-established`（与单笔校验同源映射）。

## WaaS

- [x] 子地址「更多」含「建立资产信任」（Stellar/XRPL 代币网络 · `resolveWaasSubAddressMoreMenuPrimary`）。
- [x] 流程与钱包共用 `StellarXrplOverlayHost` / `PaymentEngineDataListPage` Skid。

## 交易记录

- [x] 全局交易记录第 11 行（index 10）：类型「建立资产信任」，金额 `0 XLM`，收款 `—`。
- [x] 详情含：建立信任币种、付款地址、矿工费、发起人、签名人（`buildTransactionRecordDetailSections`）。

## 工程

- [x] 仅 `@eds/desktop-*`；Popup 走 `usePopupShellLifecycle`；成功反馈 `showAppEndFeedback` / `showAppEndFeedbackAfterOverlay`。
- [x] 链名全称：Stellar、XRP Ledger（列表/Tag 不写缩写拼接）。
- [x] `pnpm typecheck` 通过；相关 verify 脚本通过。

## 待产品 / 后端

- [ ] 交易密码 / Google 验证完整链（当前建立信任为演示直出成功反馈）。
- [ ] 发送页 Memo（Stellar 五型 / XRP 格式）UI。
- [ ] API 文档：XLM 不支持 API 创建子地址（文档站，非本仓）。
- [ ] 「了解更多」外链（简/繁/英）定稿 URL。