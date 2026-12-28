import { syncAllUserCreatedDataModules } from './userCreatedDataModuleRegistry';

/** 用户主动写入内存真源后必调：刷入 localStorage（滑动续期 6h）。 */
export function flushUserCreatedDataSync() {
  syncAllUserCreatedDataModules();
}