import { isEstablishTrustlinePublishedRow } from '@/scenes/shared/stellarXrpl/establishTrustlineSigningFlags';
import { getWalletSendRecordByListRowIndex } from '@/scenes/wallet/walletSendPublishedRowData';
import { isWalletSendPublishedRow } from '@/scenes/wallet/walletSendPublishedFlags';
import { resolveWalletSendInitiationModule } from '@/scenes/wallet/walletSendInitiationModule';
import { buildTransferTypeRowValues } from './tasksListFieldBusinessTypeRowData';
import { buildApplicationTimeSecondaryValue } from './businessTypeDisplay';
import {
  isWaasPayoutTransferType,
  resolveWaasProjectNameForRow,
} from '../shared/waasProjectNames';
import {
  APP_SHELL_CURRENT_USER,
  appShellCurrentUserInitiatorListValue,
} from '@/app/appShellCurrentUser';
import { maskDisplayEmail } from '@/utils/maskDisplayEmail';

export type GeneralStructureRowValues = {
  value: string;
  secondaryValue: string;
  showLeftTag?: boolean;
  showRightTag?: boolean;
  leftLabel?: string;
  rightLabel?: string;
  leftSystemType?: string;
  rightSystemType?: string;
  initiatorIconKind?: 'avatar' | 'app' | 'none';
  initiatorAppIcon?: string;
  avatarInitials?: string;
  avatarColorIndex?: number;
};

/** email-display-seed — 出仓脱敏 */
export function formatInitiatorValue(displayName: string, email: string): string {
  return `${displayName} (${maskDisplayEmail(email)})`;
}

function buildMeInitiatorRow(value: string): GeneralStructureRowValues {
  return {
    value,
    secondaryValue: '',
    showLeftTag: true,
    leftLabel: 'Me',
    leftSystemType: 'stroke-solid',
    avatarInitials: APP_SHELL_CURRENT_USER.avatarInitials,
    avatarColorIndex: APP_SHELL_CURRENT_USER.avatarColorIndex,
  };
}

/** 发起方主行 demo（0–7）；副行申请时间见 APPLICATION_TIME_ROW_PRESETS。email-display-seed */
const INITIATOR_PRIMARY_PRESETS: readonly GeneralStructureRowValues[] = [
  {
    value: formatInitiatorValue('Treasury', 'treasury@udun.com'),
    secondaryValue: '',
  },
  buildMeInitiatorRow(appShellCurrentUserInitiatorListValue()),
  buildMeInitiatorRow(appShellCurrentUserInitiatorListValue()),
  {
    value: formatInitiatorValue('Ops Team', 'ops@udun.com'),
    secondaryValue: '',
  },
  {
    value: formatInitiatorValue('Ben', 'ben@gmail.com'),
    secondaryValue: '',
  },
  {
    value: formatInitiatorValue('Name', 'testabc@gmail.com'),
    secondaryValue: '',
  },
  {
    value: formatInitiatorValue('Chris', 'chris@proton.me'),
    secondaryValue: '',
  },
  {
    value: formatInitiatorValue('Finance Bot', 'bot@udun.com'),
    secondaryValue: '',
  },
] as const;

function seededFraction(rowIndex: number, salt: number): number {
  const x = Math.sin((rowIndex + 1) * 9973 + salt * 7919) * 10000;
  return x - Math.floor(x);
}

function buildRandomGeneralStructureRowValues(rowIndex: number): GeneralStructureRowValues {
  const names = ['Dana', 'Evan', 'Faye', 'Glen', 'Hana', 'Ivan', 'Jade', 'Kyle'];
  const domains = ['gmail.com', 'company.io', 'outlook.com', 'proton.me', 'udun.com'];
  const name = names[rowIndex % names.length] ?? 'User';
  const domain = domains[Math.floor(seededFraction(rowIndex, 1) * domains.length)] ?? 'gmail.com';
  const rawLocal = `${name.toLowerCase()}${rowIndex + 1}`;

  return {
    value: formatInitiatorValue(name, `${rawLocal}@${domain}`),
    secondaryValue: buildApplicationTimeSecondaryValue(rowIndex),
  };
}

function resolveInitiatorPrimaryPreset(rowIndex: number): GeneralStructureRowValues {
  const preset = INITIATOR_PRIMARY_PRESETS[rowIndex];
  if (preset) {
    return {
      ...preset,
      secondaryValue: buildApplicationTimeSecondaryValue(rowIndex),
    };
  }
  return buildRandomGeneralStructureRowValues(rowIndex);
}

function isWalletSendFromWaasModule(rowIndex: number): boolean {
  if (!isWalletSendPublishedRow(rowIndex)) return false;
  return (
    resolveWalletSendInitiationModule(getWalletSendRecordByListRowIndex(rowIndex))
    === 'waas'
  );
}

export function buildGeneralStructureRowValues(rowIndex: number): GeneralStructureRowValues {
  const transferType = buildTransferTypeRowValues(rowIndex);
  const base = isEstablishTrustlinePublishedRow(rowIndex) || isWalletSendPublishedRow(rowIndex)
    ? {
      ...buildMeInitiatorRow(appShellCurrentUserInitiatorListValue()),
      secondaryValue: buildApplicationTimeSecondaryValue(rowIndex),
    }
    : resolveInitiatorPrimaryPreset(rowIndex);

  if (isWaasPayoutTransferType(transferType.value) || isWalletSendFromWaasModule(rowIndex)) {
    return {
      ...base,
      value: resolveWaasProjectNameForRow(rowIndex),
      showLeftTag: false,
      leftLabel: undefined,
      leftSystemType: undefined,
      initiatorIconKind: 'none',
    };
  }

  return {
    ...base,
    initiatorIconKind: 'avatar',
  };
}
