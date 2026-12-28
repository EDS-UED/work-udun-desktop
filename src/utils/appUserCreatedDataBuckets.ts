/** localStorage 分桶 key（主动创建 / 主动改动的会话数据；静态列表 mock 不入库）。 */

export const USER_CREATED_BUCKET_ESTABLISH_TRUSTLINE = 'establish-trustline.v1';
export const USER_CREATED_BUCKET_WALLET_SEND_TRANSFER = 'wallet-send-transfer.v1';
export const USER_CREATED_BUCKET_WALLET_SEND_REPORT_ON_CHAIN =
  'transaction-records.wallet-send-on-chain.v1';
export const USER_CREATED_BUCKET_SIGNING_STORE = 'tasks.signing-store.v1';
export const USER_CREATED_BUCKET_APPROVAL_STORE = 'tasks.approval-store.v1';
export const USER_CREATED_BUCKET_FEE_RECORD_SESSION = 'manage.fee-record-session.v1';
export const USER_CREATED_BUCKET_WEBHOOK_DELTA = 'manage.webhook-delta.v1';
export const USER_CREATED_BUCKET_TEAM_API_DELTA = 'manage.team-api-delta.v1';
export const USER_CREATED_BUCKET_WAAS_USER_PROJECTS = 'project.waas-user-projects.v1';
export const USER_CREATED_BUCKET_RISK_AUTO_RULE = 'risk-control.auto-rule.v1';
export const USER_CREATED_BUCKET_RISK_AML_PATCHES = 'risk-control.aml-query-patches.v1';
export const USER_CREATED_BUCKET_RISK_AML_MANUAL_QUERIES =
  'risk-control.aml-manual-queries.v1';
export const USER_CREATED_BUCKET_MANAGE_MEMBER_DELETED = 'manage.member-deleted-ids.v1';
export const USER_CREATED_BUCKET_MANAGE_ROLE = 'manage.role-session.v1';
export const USER_CREATED_BUCKET_MANAGE_OVERVIEW = 'manage.overview-session.v1';
export const USER_CREATED_BUCKET_MULTI_SIGN = 'tasks.multi-sign-invitation.v1';