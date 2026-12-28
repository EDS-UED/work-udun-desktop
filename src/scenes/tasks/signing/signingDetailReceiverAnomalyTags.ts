import {
  currencyAddressReceiverInactiveTagOverrides,
  currencyAddressReceiverTrustlineTagOverrides,
  currencyAddressSigningDemoReceiverTagHygiene,
} from '../list-field/listFieldCurrencyTagCustomize';
import { isEstablishTrustlinePublishedRow } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import { STELLAR_XRPL_SIGNING_DEMO_ROW_INDEX } from '@/scenes/shared/stellarXrpl/stellarXrplSigningDemo';
import {
  SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX,
  SIGNING_XLM_DEMO_ROW_INDEX,
  SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX,
} from './signingStellarXrplDemoRows';

/** 详情接收方须展示灰 Tag 的待签名演示行（列表不展示）。 */
export function signingDetailRowHasReceiverAnomalyTags(rowIndex: number): boolean {
  if (isEstablishTrustlinePublishedRow(rowIndex)) return false;
  return (
    rowIndex === SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX
    || rowIndex === STELLAR_XRPL_SIGNING_DEMO_ROW_INDEX
    || rowIndex === SIGNING_XLM_DEMO_ROW_INDEX
    || rowIndex === SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX
  );
}

/** 仅详情 / 校验：列表 customize 不注入，避免 DataList 展示灰 Tag。 */
export function applySigningDetailReceiverAnomalyTagOverrides(
  customize: Record<string, unknown>,
  rowIndex: number,
): Record<string, unknown> {
  if (isEstablishTrustlinePublishedRow(rowIndex)) {
    return customize;
  }
  if (rowIndex === SIGNING_USDT_STELLAR_TRUSTLINE_DEMO_ROW_INDEX) {
    return {
      ...customize,
      ...currencyAddressSigningDemoReceiverTagHygiene('to', 1),
      ...currencyAddressReceiverTrustlineTagOverrides('to', 1),
    };
  }
  if (rowIndex === STELLAR_XRPL_SIGNING_DEMO_ROW_INDEX) {
    return {
      ...customize,
      ...currencyAddressSigningDemoReceiverTagHygiene('to', 1),
      ...currencyAddressReceiverInactiveTagOverrides('to', 1),
    };
  }
  if (
    rowIndex === SIGNING_XLM_DEMO_ROW_INDEX
    || rowIndex === SIGNING_XLM_INACTIVE_ACTIVATION_OK_ROW_INDEX
  ) {
    return {
      ...customize,
      ...currencyAddressSigningDemoReceiverTagHygiene('to', 1),
      ...currencyAddressReceiverInactiveTagOverrides('to', 1),
    };
  }
  return customize;
}