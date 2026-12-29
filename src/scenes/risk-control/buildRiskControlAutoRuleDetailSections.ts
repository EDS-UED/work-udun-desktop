import {
  createDetailApplyItemRow,
  type DetailItemData,
  type DetailSectionData,
} from '@eds/desktop-components';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  buildRiskControlCurrencyConditionsItem,
  buildRiskControlExpandedCurrencyValueEntries,
} from './buildRiskControlCurrencyDetailItem';
import {
  formatAutoRuleRiskRatingCriteria,
  resolveRiskControlAutoRuleRecordDetail,
} from './riskControlAutoRuleDetailData';
import { autoRuleTeamMemberById } from './auto-rule/riskControlAutoRuleMemberOptions';
import { isInflowTriggerTypeKey } from './auto-rule/riskControlAutoRuleInflowTriggerOptions';
import {
  formatInflowAddressTypeDetailValue,
} from './auto-rule/riskControlAutoRuleInflowAddressTypeOptions';

export const AUTO_RULE_CREATOR_ITEM_KEY = 'auto-rule-creator';
export const AUTO_RULE_ALERT_RECIPIENT_ITEM_KEY = 'auto-rule-alert-recipient';
export const AUTO_RULE_CURRENCIES_ITEM_KEY = 'auto-rule-currencies';

/** initiated-by 变体默认带演示设备信息；接收人只展示姓名与邮箱。 */
function createDetailPersonRowWithoutDevice(
  overrides: Parameters<typeof createDetailApplyItemRow>[1],
): DetailItemData {
  return {
    ...createDetailApplyItemRow('initiated-by', overrides),
    valueDeviceInfo: undefined,
  };
}

export {
  buildRiskControlCurrencyConditionValueEntries as buildAutoRuleCurrencyConditionValueEntries,
  formatRiskControlCurrencyConditionThresholdLabel as formatAutoRuleCurrencyConditionThresholdLabel,
} from './buildRiskControlCurrencyDetailItem';

export function buildAutoRuleExpandedCurrencyValueEntries(
  detail: ReturnType<typeof resolveRiskControlAutoRuleRecordDetail>,
  translate: (key: string) => string,
) {
  const thresholdLabelKey =
    detail.direction === 'outflow'
      ? 'Auto rule per payout amount threshold'
      : 'Auto rule collection amount threshold';
  return buildRiskControlExpandedCurrencyValueEntries(
    detail.currencyConditions,
    translate,
    thresholdLabelKey,
    detail.hiddenCurrencyConditionCount,
  );
}

function buildOutflowTriggerItems(
  detail: ReturnType<typeof resolveRiskControlAutoRuleRecordDetail>,
  translate: (key: string) => string,
  riskRatingCriteria: string,
): DetailItemData[] {
  const walletOrProjectTitle = detail.withdrawalTypeKey === 'API Payout'
    ? translate('WaaS Project')
    : translate('Wallet');

  const items: DetailItemData[] = [
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-withdrawal-type',
        title: translate('Withdrawal Type'),
        value: translate(detail.withdrawalTypeKey ?? 'Manual Transfer'),
      }),
      titleIcon: 'eds-business-type',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-outflow-scope-target',
        title: walletOrProjectTitle,
        value: detail.waasProject,
      }),
      titleIcon: detail.withdrawalTypeKey === 'API Payout' ? 'eds-floder-favorite' : 'eds-wallet',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-skip-whitelist',
        title: translate('Skip addresses in whitelist'),
        value: detail.skipWhitelistEnabled ? translate('Enable') : translate('Disabled'),
      }),
      titleIcon: 'eds-white-list',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-skip-internal',
        title: translate('Skip internal team addresses'),
        value: detail.skipInternalTeamEnabled ? translate('Enable') : translate('Disabled'),
      }),
      titleIcon: 'eds-associates',
    },
  ];

  const currencyItem = buildRiskControlCurrencyConditionsItem({
    itemKey: AUTO_RULE_CURRENCIES_ITEM_KEY,
    title: translate('Currency'),
    conditions: detail.currencyConditions,
    hiddenCount: detail.hiddenCurrencyConditionCount,
    translate,
    thresholdLabelKey: 'Auto rule per payout amount threshold',
  });
  if (currencyItem) items.push(currencyItem);

  items.push(
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-service-provider',
        title: translate('Auto rule detail service provider'),
        value: detail.serviceProvider,
      }),
      titleIcon: 'eds-circle-pentagram',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-screening-node',
        title: translate('Screening Node'),
        value: translate(detail.screeningNodeKey ?? 'Before approval process'),
      }),
      titleIcon: 'eds-hierarchy',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-risk-rating-criteria',
        title: translate('Risk Rating Criteria'),
        value: riskRatingCriteria,
      }),
      titleIcon: 'eds-triangle-flag',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-risk-control-action',
        title: translate('Risk control action'),
        value: translate(detail.riskControlActionKey ?? 'Alarm the reviewer(s)/signer(s)'),
      }),
      titleIcon: 'eds-aml-warning',
    },
    {
      ...createDetailApplyItemRow('text', {
        key: 'auto-rule-exception-handling',
        title: translate('Screening Exception handling'),
        value: translate(detail.exceptionHandlingKey ?? 'Skip the query'),
      }),
      titleIcon: 'eds-abnormal-orders',
    },
  );

  appendAutoRuleRiskAlertRecipientItems(detail, translate, items);

  return items;
}

const RISK_ALERT_IN_APP = 'In-app notification';
const RISK_ALERT_EMAIL = 'Email notification';

function buildInflowDepositMethodItem(
  detail: ReturnType<typeof resolveRiskControlAutoRuleRecordDetail>,
  translate: (key: string) => string,
): DetailItemData {
  return {
    ...createDetailApplyItemRow('text', {
      key: 'auto-rule-inflow-trigger-type',
      title: translate('Screening Direction'),
      value: translate(
        isInflowTriggerTypeKey(detail.withdrawalTypeKey ?? '')
          ? (detail.withdrawalTypeKey ?? 'Screen inflow funds')
          : 'Screen inflow funds',
      ),
    }),
    titleIcon: 'eds-business-type',
  };
}

function appendAutoRuleRiskAlertRecipientItems(
  detail: ReturnType<typeof resolveRiskControlAutoRuleRecordDetail>,
  translate: (key: string) => string,
  items: DetailItemData[],
) {
  const alertKeys = detail.riskAlertRecipientKeys ?? [];
  const hasInApp = alertKeys.includes(RISK_ALERT_IN_APP);
  const hasEmail = alertKeys.includes(RISK_ALERT_EMAIL);
  let alertRowIndex = 0;

  if (hasInApp) {
    const recipientIds = detail.riskAlertInAppRecipientIds ?? [];
    if (recipientIds.length === 0) {
      items.push({
        ...createDetailApplyItemRow('text', {
          key: AUTO_RULE_ALERT_RECIPIENT_ITEM_KEY,
          title: translate('Risk Alert Recipient'),
          value: translate(RISK_ALERT_IN_APP),
        }),
        titleIcon: 'eds-user-notification',
      });
      alertRowIndex += 1;
    } else {
      recipientIds.forEach((id, index) => {
        const member = autoRuleTeamMemberById(id);
        const isFirstAlertRow = alertRowIndex === 0;
        items.push({
          ...createDetailPersonRowWithoutDevice({
            key:
              isFirstAlertRow && index === 0
                ? AUTO_RULE_ALERT_RECIPIENT_ITEM_KEY
                : `auto-rule-alert-recipient-in-app-${id}`,
            title: isFirstAlertRow ? translate('Risk Alert Recipient') : '',
            value: member?.name ?? id,
            valueSymbolAvatarName: member?.avatarName,
            valueSecondary: member?.emailMasked,
          }),
          titleIcon: isFirstAlertRow ? 'eds-user-notification' : undefined,
        });
        alertRowIndex += 1;
      });
    }
  }

  if (hasEmail) {
    const teamNames = (detail.riskAlertEmailTeamMemberIds ?? [])
      .map((id) => autoRuleTeamMemberById(id)?.name ?? id)
      .join(', ');
    const emailValue = teamNames
      ? `${translate(RISK_ALERT_EMAIL)}: ${teamNames}`
      : translate(RISK_ALERT_EMAIL);
    items.push({
      ...createDetailApplyItemRow('text', {
        key: hasInApp ? 'auto-rule-alert-recipient-email' : AUTO_RULE_ALERT_RECIPIENT_ITEM_KEY,
        title: alertRowIndex === 0 ? translate('Risk Alert Recipient') : '',
        value: emailValue,
      }),
      titleIcon: alertRowIndex === 0 ? 'eds-user-notification' : undefined,
    });
  }
}

export function buildRiskControlAutoRuleDetailSections(
  row: PaymentEngineRecordRow,
  translate: (key: string) => string,
): DetailSectionData[] {
  const detail = resolveRiskControlAutoRuleRecordDetail(row);
  const riskRatingCriteria = formatAutoRuleRiskRatingCriteria(row, translate);
  const currencyItem = buildRiskControlCurrencyConditionsItem({
    itemKey: AUTO_RULE_CURRENCIES_ITEM_KEY,
    title: translate('Currency'),
    conditions: detail.currencyConditions,
    hiddenCount: detail.hiddenCurrencyConditionCount,
    translate,
  });

  const overviewItems: DetailItemData[] = [
    {
      ...createDetailApplyItemRow('brand-number', {
        key: 'auto-rule-record-number',
        title: translate('Rule Number'),
        value: detail.recordNumber,
      }),
      titleIcon: 'eds-brand-numbers',
    },
    createDetailApplyItemRow('initiated-by', {
      key: AUTO_RULE_CREATOR_ITEM_KEY,
      title: translate('Creator'),
      value: detail.creatorName,
      valueSymbolAvatarName: detail.creatorAvatarName,
      valueSecondary: detail.creatorEmailMasked,
    }),
    createDetailApplyItemRow('time', {
      key: 'auto-rule-created-at',
      title: translate('Creation Time'),
      value: detail.createdAt,
    }),
    ...(detail.direction === 'inflow'
      ? [buildInflowDepositMethodItem(detail, translate)]
      : []),
  ];

  const triggerItems: DetailItemData[] = detail.direction === 'outflow'
    ? buildOutflowTriggerItems(detail, translate, riskRatingCriteria)
    : (() => {
      const inflowItems: DetailItemData[] = [
        {
          ...createDetailApplyItemRow('text', {
            key: 'auto-rule-waas-project',
            title: translate('Wallet'),
            value: detail.waasProject,
          }),
          titleIcon: 'eds-wallet',
        },
      ];
      if (currencyItem) inflowItems.push(currencyItem);
      inflowItems.push(
        createDetailApplyItemRow('type', {
          key: 'auto-rule-inflow-address-type',
          title: translate('Auto rule inflow address type'),
          value: formatInflowAddressTypeDetailValue(
            detail.inflowAddressTypeIds,
            translate,
          ),
        }),
        {
          ...createDetailApplyItemRow('text', {
            key: 'auto-rule-service-provider',
            title: translate('Auto rule detail service provider'),
            value: detail.serviceProvider,
          }),
          titleIcon: 'eds-circle-pentagram',
        },
      );
      inflowItems.push(
        {
          ...createDetailApplyItemRow('text', {
            key: 'auto-rule-inflow-risk-handling',
            title: translate('Auto rule risk handling strategy'),
            value:
              detail.inflowDisableAddressOnRisk === true
                ? translate('Auto rule inflow disable address')
                : translate('Disabled'),
          }),
          titleIcon: 'eds-abnormal-orders',
        },
        {
          ...createDetailApplyItemRow('text', {
            key: 'auto-rule-risk-rating-criteria',
            title: translate('Risk Rating Criteria'),
            value: riskRatingCriteria,
          }),
          titleIcon: 'eds-triangle-flag',
        },
      );
      appendAutoRuleRiskAlertRecipientItems(detail, translate, inflowItems);
      const hasAlertRecipientRows = inflowItems.some(
        (item) =>
          item.key === AUTO_RULE_ALERT_RECIPIENT_ITEM_KEY
          || String(item.key ?? '').startsWith('auto-rule-alert-recipient'),
      );
      if (!hasAlertRecipientRows && detail.alertRecipientName?.trim()) {
        inflowItems.push({
          ...createDetailPersonRowWithoutDevice({
            key: AUTO_RULE_ALERT_RECIPIENT_ITEM_KEY,
            title: translate('Risk Alert Recipient'),
            value: detail.alertRecipientName,
            valueSymbolAvatarName: detail.alertRecipientAvatarName,
            valueSecondary: detail.alertRecipientEmailMasked,
          }),
          titleIcon: 'eds-user-notification',
        });
      }
      return inflowItems;
    })();

  return [
    {
      key: 'auto-rule-overview',
      items: overviewItems,
      showDivider: true,
    },
    {
      key: 'auto-rule-trigger-rules',
      title: translate('Auto rule trigger condition'),
      items: triggerItems,
    },
  ];
}
