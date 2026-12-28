/** 币种 + 网络工具栏选择 → 默认付款/收款地址作用域（无跨模块副作用）。 */
export function buildWalletDefaultAddressScopeKey(selection: {
  currencyKey: string;
  networkKey: string;
}): string {
  return `${selection.currencyKey.trim()}:${selection.networkKey.trim()}`;
}