/** 无分片引导 · EgBusinessDialog 设备卡演示数据。 */
export const ESTABLISH_TRUSTLINE_DEVICE_MOCK = {
  deviceName: 'MacBookPro (MacOS 15.6)',
  appVersion: 'Desktop 3.5.2',
  deviceId: 'IWFHYTGUMF',
} as const;

export function buildEstablishTrustlineDeviceInfoCopyText(): string {
  const { deviceName, appVersion, deviceId } = ESTABLISH_TRUSTLINE_DEVICE_MOCK;
  return [
    deviceName,
    appVersion,
    `Device ID: ${deviceId}`,
  ].join('\n');
}