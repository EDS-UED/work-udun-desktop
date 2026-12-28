import {
  createDetailApplyItemRow,
  type DetailItemData,
  type DetailSectionData,
} from '@eds/desktop-components';
import { formatEmptyDisplayValue } from '@/utils/formatEmptyDisplay';
import type { PaymentEngineRecordRow } from '@/scenes/payment-engine/paymentEngineRecordConfigs';
import {
  createPaymentEngineDetailTimeRowByIndex,
} from '@/scenes/payment-engine/paymentEngineDetailApplyItemRows';
import { resolvePaymentTransactionRecordDetail } from '@/scenes/payment-engine/paymentEngineTransactionRecordDetailData';
import { buildDetailCurrencyAmountItems } from '@/scenes/tasks/shared/buildDetailCurrencyAmountItems';
import { resolveWalletTransactionMemoSupported } from './resolveWalletTransactionMemoSupported';
import {
  paymentTransactionRowShowsReceiverAddress,
  resolvePaymentTransactionDetailReceiverAddress,
  resolvePaymentTransactionTrustlineDetailCurrencyFields,
} from '@/scenes/shared/paymentTransactionTrustlineDemoRow';

function buildWalletTransactionRecordDetailItems(
  row: PaymentEngineRecordRow,
  menuItem: string,
  translate: (key: string) => string,
): DetailItemData[] {
  const detail = resolvePaymentTransactionRecordDetail(row, menuItem);
  const timeFieldTotal = 2;
  let timeFieldIndex = 0;

  const currencyFields = resolvePaymentTransactionTrustlineDetailCurrencyFields(row);

  const items: DetailItemData[] = [
    ...buildDetailCurrencyAmountItems(
      {
        amountRowValue: row.orderAmount,
        amountCryptoSymbol: currencyFields.amountCryptoSymbol,
        amountCryptoName: currencyFields.amountCryptoName,
        amountNetworkLabel: currencyFields.amountNetworkLabel,
      },
      translate,
    ).map((item) => ({
      ...item,
      key: 'wallet-transaction-record-currency',
    })),
    createDetailApplyItemRow('initiated-by', {
      key: 'wallet-transaction-record-initiator',
      title: translate('Wallet Transaction Record Initiator'),
      value: detail.submittedBy,
    }),
  ];

  items.push(
    createDetailApplyItemRow('sender', {
      key: 'wallet-transaction-record-sender',
      title: translate('Sender'),
      value: detail.senderAddress,
      tag: detail.senderAlias ?? '',
    }),
    createDetailApplyItemRow('receiver', {
      key: 'wallet-transaction-record-receiver',
      title: translate('Receiver'),
      value: formatEmptyDisplayValue(
        resolvePaymentTransactionDetailReceiverAddress(row) || detail.receiverAddress,
      ),
      tag: paymentTransactionRowShowsReceiverAddress(row)
        ? (detail.receiverAlias ?? '')
        : '',
    }),
    createDetailApplyItemRow('fee', {
      key: 'wallet-transaction-record-miner-fee',
      title: translate('Miner Fee'),
      value: formatEmptyDisplayValue(detail.minerFee),
    }),
    createPaymentEngineDetailTimeRowByIndex(
      {
        key: 'wallet-transaction-record-initiation-time',
        title: translate('Initiation Time'),
        value: detail.createdAt,
      },
      timeFieldIndex++,
      timeFieldTotal,
    ),
    createPaymentEngineDetailTimeRowByIndex(
      {
        key: 'wallet-transaction-record-completion-time',
        title: translate('Completion Time'),
        value: formatEmptyDisplayValue(detail.completionTime),
      },
      timeFieldIndex++,
      timeFieldTotal,
    ),
    createDetailApplyItemRow('txid', {
      key: 'wallet-transaction-record-tx-hash',
      title: translate('Transaction hash'),
      value: formatEmptyDisplayValue(detail.txHash),
    }),
  );

  const memoText = detail.memo?.trim();
  if (resolveWalletTransactionMemoSupported(row) && memoText) {
    items.push(
      createDetailApplyItemRow('memo', {
        key: 'wallet-transaction-record-memo',
        title: translate('Memo'),
        value: formatEmptyDisplayValue(memoText),
      }),
    );
  }

  const remarkText = detail.remark?.trim();
  if (remarkText) {
    items.push(
      createDetailApplyItemRow('remark', {
        key: 'wallet-transaction-record-remark',
        title: translate('Remark'),
        value: formatEmptyDisplayValue(remarkText),
      }),
    );
  }

  return items;
}

export function buildWalletTransactionRecordDetailSections(
  row: PaymentEngineRecordRow,
  menuItem: string,
  translate: (key: string) => string,
): DetailSectionData[] {
  return [
    {
      key: 'wallet-transaction-record-detail',
      showDivider: false,
      items: buildWalletTransactionRecordDetailItems(row, menuItem, translate),
    },
  ];
}