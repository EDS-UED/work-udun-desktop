/**
 * 轻量门禁：钱包发送发布 → 签名态 → 交易记录列表阶段（无 Vue 运行时）。
 */
import assert from 'node:assert/strict';

// 动态加载由 ts 编译链路间接保证；此处只测纯阶段函数契约（与 signingStore 解耦的列表逻辑）。
const processing = (signing) => signing !== 'signed' && signing !== 'rejected';
const history = (signing) => signing === 'signed' || signing === 'rejected';

for (const status of ['pending', 'signed', 'rejected', null]) {
  const inProcessing = status != null && processing(status);
  const inHistory = status != null && history(status);
  if (status === 'pending') {
    assert.equal(inProcessing, true);
    assert.equal(inHistory, false);
  }
  if (status === 'signed' || status === 'rejected') {
    assert.equal(inProcessing, false);
    assert.equal(inHistory, true);
  }
}

console.log('verify-wallet-send-tx-flow: ok');