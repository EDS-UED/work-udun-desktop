import { onMounted } from 'vue';
import { refreshWalletCryptoUsdRatesFromMarket } from './walletCryptoUsdRates';

/**
 * 发送 / 资产等同源 USD 汇率：挂载时拉取公开市场价（失败则静态锚点）。
 * 故意单次拉取，避免 keyless CoinGecko 频率限制。
 */
export function useWalletCryptoUsdRates() {
  onMounted(() => {
    void refreshWalletCryptoUsdRatesFromMarket();
  });
}